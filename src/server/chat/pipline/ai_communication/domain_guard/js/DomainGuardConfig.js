// Modell, API-URL, Schema
const path = require('node:path');

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';

const OLLAMA_API_URL =
  process.env.OLLAMA_API_URL || `${OLLAMA_BASE_URL}/api/chat`;

const OLLAMA_EMBED_API_URL =
  process.env.OLLAMA_EMBED_API_URL || `${OLLAMA_BASE_URL}/api/embed`;

const DOMAIN_MODEL = process.env.DOMAIN_MODEL || 'llama3.1:8b';
const DOMAIN_RIGEL_MODEL = process.env.DOMAIN_RIGEL_MODEL || DOMAIN_MODEL;

const DOMAIN_EMBEDDING_MODEL =
  process.env.DOMAIN_EMBEDDING_MODEL || 'nomic-embed-text';

const SYSTEM_PROMPT_PATH = path.join(
  __dirname,
  '..',
  'domain_guard_system_prompts'
);

const DOMAIN_RAG_DIR = path.join(__dirname, '..', 'domain_guard_rag');

const DOMAIN_RAG_EXAMPLES_PATH =
  process.env.DOMAIN_RAG_EXAMPLES_PATH ||
  path.join(DOMAIN_RAG_DIR, 'domain_rag_examples.json');

const DOMAIN_RAG_INDEX_PATH =
  process.env.DOMAIN_RAG_INDEX_PATH ||
  path.join(DOMAIN_RAG_DIR, 'domain_rag_index.json');

const DOMAIN_RAG_EXAMPLE_LIMIT = Number(
  process.env.DOMAIN_RAG_EXAMPLE_LIMIT || 3
);

const DOMAIN_RAG_ENABLED = String(
  process.env.DOMAIN_RAG_ENABLED || 'true'
).toLowerCase() !== 'false';

const DOMAIN_RAG_DIVERSE_ROUTES = String(
  process.env.DOMAIN_RAG_DIVERSE_ROUTES || 'true'
).toLowerCase() !== 'false';

const DOMAIN_GATE_SCHEMA = {
  type: 'object',
  properties: {
    route: {
      type: 'string',
      enum: ['pass', 'block', 'clarify']
    },
    confidence: {
      type: 'number',
      minimum: 0,
      maximum: 1
    },
    domain_topic: {
      type: 'string',
      maxLength: 80
    },
    reason: {
      type: 'string',
      maxLength: 180
    }
  },
  required: ['route', 'confidence', 'domain_topic', 'reason'],
  additionalProperties: false
};

const PROMPT_VIEW_FULL_MAX_CHARS = Number(
  process.env.DOMAIN_PROMPT_VIEW_FULL_MAX_CHARS || 8000
);

const PROMPT_VIEW_START_CHARS = Number(
  process.env.DOMAIN_PROMPT_VIEW_START_CHARS || 2500
);

const PROMPT_VIEW_END_CHARS = Number(
  process.env.DOMAIN_PROMPT_VIEW_END_CHARS || 1800
);

const PROMPT_VIEW_WINDOW_CHARS = Number(
  process.env.DOMAIN_PROMPT_VIEW_WINDOW_CHARS || 900
);

const PROMPT_VIEW_MAX_WINDOWS = Number(
  process.env.DOMAIN_PROMPT_VIEW_MAX_WINDOWS || 8
);

module.exports = {
  OLLAMA_API_URL,
  OLLAMA_EMBED_API_URL,
  DOMAIN_MODEL,
  DOMAIN_RIGEL_MODEL,
  DOMAIN_EMBEDDING_MODEL,
  SYSTEM_PROMPT_PATH,
  DOMAIN_RAG_DIR,
  DOMAIN_RAG_EXAMPLES_PATH,
  DOMAIN_RAG_INDEX_PATH,
  DOMAIN_RAG_EXAMPLE_LIMIT,
  DOMAIN_RAG_ENABLED,
  DOMAIN_RAG_DIVERSE_ROUTES,
  DOMAIN_GATE_SCHEMA,
  PROMPT_VIEW_FULL_MAX_CHARS,
  PROMPT_VIEW_START_CHARS,
  PROMPT_VIEW_END_CHARS,
  PROMPT_VIEW_WINDOW_CHARS,
  PROMPT_VIEW_MAX_WINDOWS
};
