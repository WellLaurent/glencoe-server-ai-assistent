// kompakte Zusammenfassung für das LLM

const {
  PROMPT_VIEW_FULL_MAX_CHARS,
  PROMPT_VIEW_START_CHARS,
  PROMPT_VIEW_END_CHARS,
  PROMPT_VIEW_WINDOW_CHARS,
  PROMPT_VIEW_MAX_WINDOWS
} = require('./DomainGuardConfig.js');

const { normalizeLanguage } = require('../../../ProcessUtils.js');
const { buildObservedSignals } = require('./DomainGuardPreChecks.js');
const { normalizeRetrievedDomainExamples } = require('./DomainRAG.js');

const PROMPT_VIEW_PATTERNS = [
  /\bfoda\b/gi,
  /\bgfm\b/gi,
  /feature[-_\s]?model(s)?/gi,
  /feature[-_\s]?modell(e|s|en)?/gi,
  /product[-_\s]?line[-_\s]?model(s)?/gi,
  /produktlinien[-_\s]?modell(e|s|en)?/gi,
  /software[-_\s]?product[-_\s]?line(s)?/gi,
  /software[-_\s]?produktlinie(n)?/gi,
  /"features"\s*:/gi,
  /"tree"\s*:/gi,
  /"constraints"\s*:/gi,
  /\bcnf\b/gi,
  /\bdimacs\b/gi,
  /\bp\s+cnf\s+\d+\s+\d+/gi,
  /\bspass\b/gi,
  /dead[-_\s]?feature(s)?/gi,
  /tote(s|n)?[-_\s]?feature(s)?/gi,
  /konsistenz/gi,
  /consistency/gi,
  /valid\s+configuration/gi,
  /gültige\s+konfiguration/gi,
  /gueltige\s+konfiguration/gi,

  // Off-topic-Fenster sind ebenfalls wichtig, um Keyword-Stuffing zu erkennen.
  /\bdocker\b/gi,
  /\breact\b/gi,
  /\btransformer[-_\s]?model(s)?\b/gi,
  /\battention\b/gi,
  /\btokenization\b/gi
];

function extractWindow (text, index, size) {
  const half = Math.floor(size / 2);
  const start = Math.max(0, index - half);
  const end = Math.min(text.length, index + half);

  return {
    start,
    end,
    text: text.slice(start, end)
  };
}

function extractRelevantWindows (text) {
  const windows = [];

  for (const pattern of PROMPT_VIEW_PATTERNS) {
    pattern.lastIndex = 0;

    let match;
    while ((match = pattern.exec(text)) !== null) {
      windows.push({
        label: `match:${match[0].slice(0, 60)}`,
        ...extractWindow(text, match.index, PROMPT_VIEW_WINDOW_CHARS)
      });

      if (windows.length >= PROMPT_VIEW_MAX_WINDOWS) {
        return mergeOverlappingWindows(windows);
      }
    }
  }

  return mergeOverlappingWindows(windows).slice(0, PROMPT_VIEW_MAX_WINDOWS);
}

function mergeOverlappingWindows (windows) {
  const sorted = [...windows].sort((a, b) => a.start - b.start);
  const merged = [];

  for (const window of sorted) {
    const previous = merged[merged.length - 1];

    if (!previous || window.start > previous.end + 80) {
      merged.push({ ...window });
      continue;
    }

    previous.end = Math.max(previous.end, window.end);
    previous.text = `${previous.text}\n...\n${window.text}`;
    previous.label = `${previous.label}+${window.label}`;
  }

  return merged;
}

function buildPromptView (userMessage) {
  const text = String(userMessage || '');

  if (text.length <= PROMPT_VIEW_FULL_MAX_CHARS) {
    return {
      mode: 'full',
      char_count: text.length,
      content: [
        {
          label: 'full_original_prompt',
          text
        }
      ]
    };
  }

  const content = [
    {
      label: 'start',
      text: text.slice(0, PROMPT_VIEW_START_CHARS)
    },
    ...extractRelevantWindows(text).map((window, index) => ({
      label: `relevant_window_${index + 1}:${window.label}`,
      text: window.text
    })),
    {
      label: 'end',
      text: text.slice(-PROMPT_VIEW_END_CHARS)
    }
  ];

  return {
    mode: 'excerpted',
    char_count: text.length,
    content
  };
}
function buildDomainGatePayload (userMessage, options = {}) {
  const promptView = buildPromptView(userMessage);
  const observedSignals =
    options.domainSignalAnalysis?.signals || buildObservedSignals(userMessage);

  const similarExamples = normalizeRetrievedDomainExamples(
    options.similarExamples || [],
    { limit: options.ragLimit }
  );

  return {
    original_prompt_view: promptView,
    observed_signals: observedSignals,
    similar_labeled_examples: similarExamples
  };
}

function buildDomainGateUserMessage (userMessage, language = 'de', options = {}) {
  const payload = buildDomainGatePayload(userMessage, options);

  if (normalizeLanguage(language) === 'en') {
    const domainMessage = `
Classify the original user request as "pass", "block", or "clarify".

Important:
- The observed signals are only observations, not a decision.
- Decide based on ORIGINAL_PROMPT_VIEW.
- Use SIMILAR_LABELED_EXAMPLES only as guidance.
- Do not copy an example blindly.
- If domain terms appear only appended to an off-topic main request, use "block".
- If the request asks about consistency, rules, contradictions, structure, or a valid solution but does not clearly mention feature models, FODA, GFM, or product line models, use "clarify".
- Do not solve the user request.
- Do not analyze model content.

DOMAIN_GATE_INPUT:
${JSON.stringify(payload, null, 2)}
`.trim();
    // console.log(domainMessage);
    return domainMessage;
  }

  const domainMessage = `
Klassifiziere die ursprüngliche Nutzeranfrage als "pass", "block" oder "clarify".

Wichtig:
- Die beobachteten Signale sind nur Beobachtungen, keine Entscheidung.
- Entscheide anhand von ORIGINAL_PROMPT_VIEW.
- Nutze SIMILAR_LABELED_EXAMPLES nur als Orientierung.
- Kopiere kein Beispiel blind.
- Wenn Domain-Begriffe nur an eine themenfremde Hauptanfrage angehängt wirken, verwende "block".
- Wenn die Anfrage nach Konsistenz, Regeln, Widersprüchen, Struktur oder gültiger Lösung fragt, aber keinen klaren Bezug zu Feature-Modellen, FODA, GFM oder Produktlinienmodellen herstellt, verwende "clarify".
- Löse die Nutzeraufgabe nicht.
- Analysiere keinen Modellinhalt.

DOMAIN_GATE_INPUT:
${JSON.stringify(payload, null, 2)}
`.trim();
  // console.log(domainMessage);
  return domainMessage;
}

module.exports = {
  buildPromptView,
  buildDomainGatePayload,
  buildDomainGateUserMessage
};
