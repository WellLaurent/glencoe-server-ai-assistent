// eigentlicher Ollama-Aufruf
const {
  OLLAMA_API_URL,
  DOMAIN_MODEL,
  DOMAIN_RIGEL_MODEL,
  DOMAIN_GATE_SCHEMA
} = require('./DomainGuardConfig.js');
const { sendRigelGuardMessage } = require('../../RigelGuardClient.js');

const { getSystemPrompt } = require('./DomainGuardPromptLoader.js');
const { buildDomainGateUserMessage } = require('./DomainGuardRequestSummary.js');
const { parseDomainOutput } = require('./DomainGuardPostProcess.js');
const { normalizeLanguage } = require('../../../ProcessUtils.js');

async function runDomainGateLlm (userMessage, options = {}) {
  const language = normalizeLanguage(options.language || options.lang || 'de');
  const messages = [
    {
      role: 'system',
      content: getSystemPrompt(language)
    },
    {
      role: 'user',
      content: buildDomainGateUserMessage(userMessage, language, {
        domainSignalAnalysis: options.domainSignalAnalysis,
        similarExamples: options.similarExamples || [],
        ragLimit: options.ragLimit
      })
    }
  ];

  if (shouldUseRigelDomainGuard(options)) {
    const content = await sendRigelGuardMessage({
      model: options.domainRigelModel || DOMAIN_RIGEL_MODEL,
      aiModel: options.aiModel,
      apiKey: options.apiKey,
      mode: 'domainGuard',
      context: {
        responseSchema: DOMAIN_GATE_SCHEMA
      },
      messages
    });

    return parseDomainOutput(content, userMessage);
  }

  const response = await fetch(OLLAMA_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: DOMAIN_MODEL,
      messages,
      stream: false,
      options: {
        temperature: 0,
        num_predict: 180
      },
      format: DOMAIN_GATE_SCHEMA
    })
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      body.error || response.statusText || `HTTP ${response.status}`
    );
  }

  return parseDomainOutput(body.message && body.message.content, userMessage);
}

function shouldUseRigelDomainGuard (options = {}) {
  return Boolean(
    options.useRigelDomainGuard ??
      options.domainGuardUseRigel ??
      options.runDomainGuardOnRigel ??
      options.domainGuardOnRigel
  );
}

module.exports = {
  runDomainGateLlm
};
