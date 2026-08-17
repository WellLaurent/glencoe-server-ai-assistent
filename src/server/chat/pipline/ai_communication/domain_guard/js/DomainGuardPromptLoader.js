// Systemprompt-Dateien laden
const fs = require('node:fs');
const path = require('node:path');

const { SYSTEM_PROMPT_PATH } = require('./DomainGuardConfig.js');
const { normalizeLanguage } = require('../../../ProcessUtils.js');

function getSystemPromptPath (language = 'de') {
  const normalizedLanguage = normalizeLanguage(language);
  const fileName =
    normalizedLanguage === 'en'
      ? 'System_Prompt_EN.txt'
      : 'System_Prompt_DE.txt';

  return path.join(SYSTEM_PROMPT_PATH, fileName);
}

function getSystemPrompt (language = 'de') {
  return fs.readFileSync(getSystemPromptPath(language), 'utf8').trim();
}

module.exports = {
  getSystemPrompt,
  getSystemPromptPath
};
