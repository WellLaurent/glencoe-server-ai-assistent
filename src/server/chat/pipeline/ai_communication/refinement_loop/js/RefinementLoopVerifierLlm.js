const { getAnswerVerifierSystemPrompt } = require('./RefinementLoopPromptLoader.js');
const { buildAnswerVerifierUserMessage } = require('./RefinementLoopPromptBuilder.js');
const { parseVerificationOutput } = require('./RefinementLoopPostProcess.js');
const { getAnswerText, normalizeLanguage } = require('../../../ProcessUtils.js');

async function verifyAnswer ({
  userMessage,
  answer,
  domainResult,
  language = 'de',
  attempt = 1,
  verifierContext = {},
  provider,
  input
}) {
  if (!provider || typeof provider.sendMessage !== 'function') {
    throw new Error('AnswerVerifier requires the selected chat provider.');
  }
  if (!input) {
    throw new Error('AnswerVerifier requires the original chat input.');
  }

  const normalizedLanguage = normalizeLanguage(language);
  const response = await provider.sendMessage(createVerifierInput(input, {
    userMessage,
    answer,
    domainResult,
    language: normalizedLanguage,
    attempt,
    verifierContext
  }));

  return parseVerificationOutput(getAnswerText(response));
}

function createVerifierInput (input, verifierValues) {
  const language = verifierValues.language;
  const systemPrompt = getAnswerVerifierSystemPrompt(language);
  const userPrompt = buildAnswerVerifierUserMessage(verifierValues);

  return Object.assign({}, input, {
    message: `${systemPrompt}\n\n${userPrompt}`,
    stream: false,
    context: Object.assign({}, input.context || {}, {
      chatHistory: []
    })
  });
}

module.exports = {
  verifyAnswer
};
