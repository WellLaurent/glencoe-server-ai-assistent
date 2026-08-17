const ALLOWED_LANGUAGES = new Set(['deu', 'eng']);
const LANGUAGE_NAMES = {
  deu: 'German',
  eng: 'English',
  und: 'Unknown'
};
const DEFAULT_MIN_LENGTH = 40;
const USER_PROMPT_MIN_LENGTH = 40;
const MAX_DETECTION_CHARS = 12000;
const ALLOWED_CANDIDATE_MIN_SCORE = 0.8;

let francModulePromise = null;

async function checkLanguage (input, options = {}) {
  const minLength = Number(options.minLength || options.min_length || DEFAULT_MIN_LENGTH);
  const texts = getPromptTexts(input);
  const checks = [];

  for (const promptText of texts) {
    const cleanedText = cleanPromptText(promptText.text);
    const promptMinLength = getMinLengthForPromptText(promptText, minLength);

    if (cleanedText.length < promptMinLength) {
      checks.push(createCheck(promptText.id, 'und', [], cleanedText.length, true, 'too_short'));
      continue;
    }

    const check = await detectLanguage(promptText.id, cleanedText, promptMinLength);
    checks.push(check);

    if (!check.allowed) {
      return createResult(check.language, check.candidates, check.textLength, false, check.status, checks, check.id);
    }
  }

  const detectedCheck = checks.find(check => check.status === 'detected' || check.status === 'detected_by_marker');
  if (detectedCheck) {
    return createResult(detectedCheck.language, detectedCheck.candidates, detectedCheck.textLength, true, 'detected', checks);
  }

  const textLength = checks.reduce((length, check) => Math.max(length, check.textLength), 0);
  return createResult('und', [], textLength, true, 'too_short', checks);
}

async function detectLanguage (id, cleanedText, minLength) {
  const { franc, francAll } = await loadFranc();
  const sample = cleanedText.slice(0, MAX_DETECTION_CHARS);
  const language = franc(sample, { minLength });
  const candidates = francAll(sample, { minLength })
    .slice(0, 5)
    .map(candidate => {
      return {
        language: candidate[0],
        score: candidate[1],
        name: getLanguageName(candidate[0])
      };
    });

  return createCheck(
    id,
    language,
    candidates,
    cleanedText.length,
    hasAllowedLanguageCandidate(language, candidates),
    'detected'
  );
}

function getPromptTexts (input) {
  if (typeof input === 'string') {
    return [{
      id: 'message',
      text: input
    }];
  }

  if (!input || typeof input !== 'object') {
    return [{
      id: 'message',
      text: ''
    }];
  }

  const context = input.context || {};
  const texts = [];
  const userPrompt = [
    context.userPrompt,
    context.user_prompt,
    context.question
  ].find(value => typeof value === 'string' && value.trim().length > 0);

  if (userPrompt) {
    texts.push({
      id: 'userPrompt',
      text: userPrompt
    });
  }

  if (typeof input.message === 'string' && input.message.trim().length > 0 && input.message !== userPrompt) {
    texts.push({
      id: 'message',
      text: input.message
    });
  }

  if (texts.length === 0) {
    texts.push({
      id: 'message',
      text: ''
    });
  }

  return texts;
}

function getMinLengthForPromptText (promptText, defaultMinLength) {
  if (promptText.id === 'userPrompt') {
    return Math.max(defaultMinLength, USER_PROMPT_MIN_LENGTH);
  }

  return defaultMinLength;
}

function getPromptText (input) {
  const texts = getPromptTexts(input);
  return texts[0] ? texts[0].text : '';
}

function cleanPromptText (text) {
  return String(text || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/\{[A-Za-z0-9_]+\}/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[{}[\]"_:,./\\|<>~^*=+#$%&@-]+/g, ' ')
    .replace(/\b[A-Z0-9_]{3,}\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function createCheck (id, language, candidates, textLength, allowed, status) {
  return {
    id,
    allowed,
    status,
    language,
    languageName: getLanguageName(language),
    textLength,
    candidates
  };
}

function createResult (language, candidates, textLength, allowed, status, checks = [], failedTextId = null) {
  return {
    allowed,
    status,
    language,
    languageName: getLanguageName(language),
    allowedLanguages: Array.from(ALLOWED_LANGUAGES),
    textLength,
    candidates,
    checks,
    failedTextId
  };
}

function hasAllowedLanguageCandidate (language, candidates) {
  if (ALLOWED_LANGUAGES.has(language)) {
    return true;
  }

  return candidates.some(candidate => {
    return ALLOWED_LANGUAGES.has(candidate.language) &&
      Number(candidate.score) >= ALLOWED_CANDIDATE_MIN_SCORE;
  });
}

function getLanguageName (language) {
  return LANGUAGE_NAMES[language] || language;
}

async function loadFranc () {
  if (!francModulePromise) {
    francModulePromise = import('franc');
  }

  return francModulePromise;
}

module.exports = {
  checkLanguage,
  cleanPromptText,
  getPromptText,
  getPromptTexts,
  hasAllowedLanguageCandidate
};
