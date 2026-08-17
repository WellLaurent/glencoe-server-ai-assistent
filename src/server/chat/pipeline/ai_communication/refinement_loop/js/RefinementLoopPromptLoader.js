const fs = require('node:fs');
const path = require('node:path');

const { ANSWER_VERIFIER_PROMPT_PATH } = require('./RefinementLoopConfig.js');
const { normalizeLanguage } = require('../../../ProcessUtils.js');

function getAnswerVerifierSystemPromptPath (language = 'de') {
  const normalizedLanguage = normalizeLanguage(language);
  const fileName =
    normalizedLanguage === 'en' ? 'System_Prompt_EN.txt' : 'System_Prompt_DE.txt';

  return path.join(ANSWER_VERIFIER_PROMPT_PATH, fileName);
}

function getAnswerVerifierSystemPrompt (language = 'de') {
  return fs.readFileSync(getAnswerVerifierSystemPromptPath(language), 'utf8').trim();
}

module.exports = {
  getAnswerVerifierSystemPrompt,
  getAnswerVerifierSystemPromptPath
};
