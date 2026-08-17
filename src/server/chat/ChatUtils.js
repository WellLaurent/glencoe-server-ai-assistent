const RigelProvider = require('./providers/RigelProvider');
const ChatGPTProvider = require('./providers/ChatGPTProvider');
const GeminiProvider = require('./providers/GeminiProvider');
const ClaudeProvider = require('./providers/ClaudeProvider');

const PROVIDERS = new Map([
  ['qwen', {
    api: 'rigel',
    provider: RigelProvider
  }],
  ['chatgpt', {
    api: 'openai',
    provider: ChatGPTProvider
  }],
  ['gemini', {
    api: 'gemini',
    provider: GeminiProvider
  }],
  ['claude', {
    api: 'anthropic',
    provider: ClaudeProvider
  }]
]);

PROVIDERS.forEach((config, id) => {
  config.provider.id = id;
  config.provider.api = config.api;
});

function getProvider (input) {
  const config = PROVIDERS.get(getProviderId(input));
  return config ? config.provider : null;
}

function getProviderId (input) {
  return input.aiModel && input.aiModel.provider ? input.aiModel.provider : 'qwen';
}

module.exports = { getProvider, getProviderId };
