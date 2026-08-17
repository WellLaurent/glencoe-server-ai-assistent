const fs = require('node:fs/promises');
const {
  OLLAMA_EMBED_API_URL,
  DOMAIN_EMBEDDING_MODEL,
  DOMAIN_RAG_INDEX_PATH,
  DOMAIN_RAG_EXAMPLE_LIMIT,
  DOMAIN_RAG_ENABLED,
  DOMAIN_RAG_DIVERSE_ROUTES
} = require('./DomainGuardConfig.js');

const { clampNumber, truncateMiddle } = require('./DomainGuardUtils.js');

const { normalizeLanguage } = require('../../../ProcessUtils.js');

const MAX_RAG_QUERY_CHARS = 6000;
const MAX_EXAMPLE_PROMPT_CHARS = 600;
const MAX_EXAMPLE_REASON_CHARS = 220;

function normalizeWhitespace (text) {
  return String(text || '').replace(/\s+/g, ' ').trim();
}

function buildRelevantWindows (text, maxWindows = 5) {
  const source = String(text || '');
  const patterns = [
    /feature[-_\s]?modell|feature[-_\s]?model/i,
    /produktlinien[-_\s]?modell|product[-_\s]?line[-_\s]?model/i,
    /\bfoda\b/i,
    /\bgfm\b/i,
    /"features"\s*:/i,
    /"tree"\s*:/i,
    /"constraints"\s*:/i,
    /\bcnf\b|\bdimacs\b|\bp\s+cnf\s+\d+\s+\d+/i,
    /\bspass\b|proof\s+found|completion\s+found/i,
    /dead[-_\s]?feature|tote(s|n)?[-_\s]?feature/i,
    /konsistenz|konsistent|consistency|consistent|valid configuration|gültige konfiguration|gueltige konfiguration/i,
    /\bdocker\b|\breact\b|\btransformer\b|\brest[-_\s]?api\b/i
  ];

  const windows = [];
  const seen = new Set();

  for (const pattern of patterns) {
    const match = pattern.exec(source);
    if (!match) continue;

    const start = Math.max(0, match.index - 450);
    const end = Math.min(source.length, match.index + match[0].length + 450);
    const key = `${start}:${end}`;
    if (seen.has(key)) continue;
    seen.add(key);

    windows.push(source.slice(start, end));
    if (windows.length >= maxWindows) break;
  }

  return windows;
}

function buildDomainRagQuery (userMessage, options = {}) {
  const text = String(userMessage || '');
  const normalized = normalizeWhitespace(text);

  if (normalized.length <= MAX_RAG_QUERY_CHARS) {
    return normalized;
  }

  const start = text.slice(0, 1800);
  const windows = buildRelevantWindows(text, 5).join('\n---\n');
  const end = text.slice(-1200);

  return normalizeWhitespace([start, windows, end].filter(Boolean).join('\n---\n'));
}

async function embedText (text, options = {}) {
  const model = options.model || DOMAIN_EMBEDDING_MODEL;
  const input = String(text || '').trim();

  if (!input) {
    throw new Error('Cannot create an embedding for empty text.');
  }

  const response = await fetch(OLLAMA_EMBED_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      input
    })
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      body.error || response.statusText || `Embedding HTTP ${response.status}`
    );
  }

  const embedding = Array.isArray(body.embedding)
    ? body.embedding
    : Array.isArray(body.embeddings) && Array.isArray(body.embeddings[0])
      ? body.embeddings[0]
      : null;

  if (!embedding || embedding.length === 0) {
    throw new Error('Embedding response did not contain a vector.');
  }

  return embedding.map(Number);
}

function cosineSimilarity (a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
    return 0;
  }

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    const av = Number(a[i]) || 0;
    const bv = Number(b[i]) || 0;
    dot += av * bv;
    normA += av * av;
    normB += bv * bv;
  }

  if (!normA || !normB) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

async function loadDomainRagIndex (indexPath = DOMAIN_RAG_INDEX_PATH) {
  try {
    const raw = await fs.readFile(indexPath, 'utf8');
    const parsed = JSON.parse(raw);

    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed.examples)) return parsed.examples;
    return [];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

function normalizeRetrievedDomainExamples (examples, options = {}) {
  const limit = Number(options.limit || DOMAIN_RAG_EXAMPLE_LIMIT);

  return (examples || [])
    .filter((example) => example && example.route && example.prompt_excerpt)
    .slice(0, limit)
    .map((example) => ({
      id: String(example.id || ''),
      route: String(example.route || 'clarify'),
      domain_topic: String(example.domain_topic || example.topic || ''),
      prompt_excerpt: truncateMiddle(
        example.prompt_excerpt || example.prompt || '',
        MAX_EXAMPLE_PROMPT_CHARS
      ),
      reason: truncateMiddle(example.reason || '', MAX_EXAMPLE_REASON_CHARS),
      similarity: Number.isFinite(Number(example.similarity))
        ? Number(Number(example.similarity).toFixed(4))
        : undefined
    }));
}

function selectDiverseExamples (scoredExamples, limit) {
  const sorted = [...scoredExamples].sort((a, b) => b.similarity - a.similarity);

  if (!DOMAIN_RAG_DIVERSE_ROUTES) {
    return sorted.slice(0, limit);
  }

  const selected = [];
  const usedRoutes = new Set();

  for (const example of sorted) {
    if (selected.length >= limit) break;
    if (usedRoutes.has(example.route)) continue;

    selected.push(example);
    usedRoutes.add(example.route);
  }

  for (const example of sorted) {
    if (selected.length >= limit) break;
    if (selected.some((item) => item.id === example.id)) continue;
    selected.push(example);
  }

  return selected.slice(0, limit);
}

async function retrieveSimilarDomainExamples (userMessage, options = {}) {
  if (!DOMAIN_RAG_ENABLED) return [];

  const limit = Number(options.limit || DOMAIN_RAG_EXAMPLE_LIMIT);
  const language = normalizeLanguage(options.language || options.lang || 'de');
  const index = await loadDomainRagIndex(options.indexPath || DOMAIN_RAG_INDEX_PATH);

  if (!index.length) return [];

  const query = buildDomainRagQuery(userMessage, options);
  const queryEmbedding = await embedText(query, options);

  const candidates = index
    .filter((item) => Array.isArray(item.embedding) && item.embedding.length > 0)
    .filter((item) => {
      if (!item.language) return true;
      return normalizeLanguage(item.language) === language;
    });

  const fallbackCandidates = candidates.length >= limit ? candidates : index;

  const scored = fallbackCandidates.map((item) => ({
    ...item,
    similarity: clampNumber(cosineSimilarity(queryEmbedding, item.embedding), -1, 1)
  }));

  const selected = selectDiverseExamples(scored, limit);
  return normalizeRetrievedDomainExamples(selected, { limit });
}

async function buildDomainRagIndexFromExamples (examples, options = {}) {
  const model = options.model || DOMAIN_EMBEDDING_MODEL;
  const indexed = [];

  for (const example of examples || []) {
    const prompt = String(example.prompt || example.prompt_excerpt || '').trim();
    if (!prompt) continue;

    const searchText = normalizeWhitespace([
      example.route,
      example.domain_topic || example.topic || '',
      prompt,
      example.reason || ''
    ].join('\n'));

    const embedding = await embedText(searchText, { ...options, model });

    indexed.push({
      id: String(example.id || `example_${indexed.length + 1}`),
      language: normalizeLanguage(example.language || options.language || 'de'),
      route: String(example.route || 'clarify'),
      domain_topic: String(example.domain_topic || example.topic || ''),
      prompt,
      prompt_excerpt: truncateMiddle(prompt, MAX_EXAMPLE_PROMPT_CHARS),
      reason: String(example.reason || ''),
      embedding_model: model,
      embedding
    });
  }

  return indexed;
}

module.exports = {
  buildDomainRagQuery,
  retrieveSimilarDomainExamples,
  normalizeRetrievedDomainExamples,
  buildDomainRagIndexFromExamples,
  loadDomainRagIndex,
  embedText,
  cosineSimilarity
};
