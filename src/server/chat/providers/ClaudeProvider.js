const ProviderUtils = require('./ProviderUtils');

const API_URL = 'https://api.anthropic.com/v1/messages';
const API_VERSION = '2023-06-01';
const MODEL = process.env.GLENCOE_CLAUDE_MODEL || 'claude-3-5-sonnet-latest';
const MAX_TOKENS = Number.parseInt(process.env.GLENCOE_CLAUDE_MAX_TOKENS || '4096', 10);

exports.sendMessage = async function (input) {
  const response = await ProviderUtils.fetchProvider(API_URL, getRequestConfig(input), 'Claude');
  await ProviderUtils.checkHTTPError(response, 'Claude');

  const body = await ProviderUtils.readResponseBody(response);
  return ProviderUtils.createAssistantResponse(input.mode, getResponseContent(body));
};

exports.streamMessage = async function (input, onChunk) {
  const response = await ProviderUtils.fetchProvider(API_URL, getRequestConfig(input, true), 'Claude');
  await ProviderUtils.checkHTTPError(response, 'Claude');

  await ProviderUtils.readSSEStream(response, parseStreamLine, onChunk);
};

function getRequestConfig (input, stream = false) {
  return {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: stream ? 'text/event-stream' : 'application/json',
      'x-api-key': ProviderUtils.getAPIKey(input, 'Claude'),
      'anthropic-version': API_VERSION
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages: ProviderUtils.createChatMessages(input),
      stream
    })
  };
}

function parseStreamLine (line) {
  line = line.trim();
  if (!line || !line.startsWith('data:')) {
    return '';
  }

  const body = JSON.parse(line.substring(5).trim());
  if (body.type !== 'content_block_delta') {
    return '';
  }

  const delta = body.delta || {};
  return delta.text || '';
}

function getResponseContent (body) {
  const content = body.content || [];
  return content.map(part => part.type === 'text' ? part.text : '').join('');
}
