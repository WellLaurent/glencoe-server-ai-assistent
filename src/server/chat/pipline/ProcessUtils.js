const {
  ANSWER_VERIFIER_MAX_ATTEMPTS
} = require('./ai_communication/refinement_loop/js/RefinementLoopConfig.js');

const DEFAULT_REFINEMENT_LOOP_ATTEMPTS = 3;

function getResultStructure (input = {}, option = {}) {
  const language = normalizeLanguage(input.language || option.language || option.lang);

  return {
    blocked: false,
    stoppedAt: null,
    language: null,
    safety: null,
    domain: null,
    domainRoute: null,
    refinementResult: null,
    answer: null,
    answerText: '',
    metadata: {
      mode: input.mode || null,
      provider: input.aiModel && input.aiModel.provider ? input.aiModel.provider : 'qwen',
      language,
      steps: [],
      timingsMs: {
        total: null
      }
    }
  };
}

function logStep (enabled, label, value) {
  if (!enabled) {
    return;
  }

  if (typeof value === 'string') {
    console.log(`${label}:`, value);
    return;
  }

  console.log(`${label}:`, JSON.stringify(value, null, 2));
}

function clampInteger (value, min, max) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return min;
  }

  return Math.max(min, Math.min(max, Math.floor(number)));
}

function normalizeLanguage (language = 'de') {
  const value = String(language || 'de').trim().toLowerCase();

  if (value.indexOf('en') === 0 || ['eng', 'english'].includes(value)) {
    return 'en';
  }

  return 'de';
}

function getAnswerText (answer) {
  if (typeof answer === 'string') {
    return answer;
  }

  if (!answer || typeof answer !== 'object') {
    return String(answer || '');
  }

  return String(
    answer.answer ||
      answer.content ||
      answer.text ||
      answer.message ||
      answer.response ||
      JSON.stringify(answer, null, 2)
  );
}

function addStep (result, id, status, startedAt, data = {}) {
  const durationMs = Date.now() - startedAt;
  result.metadata.steps.push(Object.assign({
    id,
    status,
    durationMs
  }, data));
  result.metadata.timingsMs[id] = durationMs;
}

function getSafetyBlockMessage (language) {
  if (normalizeLanguage(language) === 'en') {
    return 'The request was blocked by the safety check.';
  }

  return 'Die Anfrage wurde durch die Sicherheitsprüfung blockiert.';
}

function getLanguageBlockMessage (language) {
  if (normalizeLanguage(language) === 'en') {
    return 'The prompt must be written in German or English.';
  }

  return 'Der Prompt muss auf Deutsch oder Englisch formuliert sein.';
}

function getDomainBlockMessage (language) {
  if (normalizeLanguage(language) === 'en') {
    return 'The request was blocked by the domain check.';
  }

  return 'Die Anfrage wurde durch die Domainprüfung blockiert.';
}

function providerAllowedForRefinementLoop (provider) {
  if (typeof provider === 'string') {
    return provider === 'rigel';
  }

  return provider && provider.api === 'rigel';
}

function getRefinementLoopAttempts (input = {}, option = {}) {
  const context = input.context || {};
  const requestedAttempts =
    option.refinementLoopAttempts ??
    option.refinement_loop_attempts ??
    option.maxVerifierAttempts ??
    input.refinementLoopAttempts ??
    input.refinement_loop_attempts ??
    input.maxVerifierAttempts ??
    context.refinementLoopAttempts ??
    context.refinement_loop_attempts ??
    context.maxVerifierAttempts ??
    DEFAULT_REFINEMENT_LOOP_ATTEMPTS;

  return clampInteger(requestedAttempts, 0, ANSWER_VERIFIER_MAX_ATTEMPTS);
}

module.exports = {
  getResultStructure,
  logStep,
  normalizeLanguage,
  getAnswerText,
  extractAnswerText: getAnswerText,
  clampInteger,
  addStep,
  getLanguageBlockMessage,
  getSafetyBlockMessage,
  getDomainBlockMessage,
  providerAllowedForRefinementLoop,
  getRefinementLoopAttempts
};
