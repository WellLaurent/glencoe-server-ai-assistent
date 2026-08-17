const ProviderUtils = require('./ProviderUtils');

const API_URL = 'https://api.openai.com/v1/chat/completions';
const MODEL = process.env.GLENCOE_CHATGPT_MODEL || 'gpt-4o-mini';

exports.sendMessage = async function (input) {
  const response = await ProviderUtils.fetchProvider(API_URL, getRequestConfig(input), 'ChatGPT');
  await ProviderUtils.checkHTTPError(response, 'ChatGPT');

  const body = await ProviderUtils.readResponseBody(response);
  return ProviderUtils.createAssistantResponse(input.mode, getResponseContent(body));
};

exports.streamMessage = async function (input, onChunk) {
  const response = await ProviderUtils.fetchProvider(API_URL, getRequestConfig(input, true), 'ChatGPT');
  await ProviderUtils.checkHTTPError(response, 'ChatGPT');

  await ProviderUtils.readSSEStream(response, parseStreamLine, onChunk);
};

function getRequestConfig (input, stream = false) {
  return {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: stream ? 'text/event-stream' : 'application/json',
      Authorization: `Bearer ${ProviderUtils.getAPIKey(input, 'ChatGPT')}`
    },
    body: JSON.stringify({
      model: MODEL,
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

  const data = line.substring(5).trim();
  if (data === '[DONE]') {
    return '';
  }

  return getStreamContent(JSON.parse(data));
}

function getStreamContent (body) {
  const choice = body.choices && body.choices.length > 0 ? body.choices[0] : null;
  const delta = choice ? choice.delta : null;
  return delta && delta.content ? delta.content : '';
}

function getResponseContent (body) {
  const choice = body.choices && body.choices.length > 0 ? body.choices[0] : null;
  const message = choice ? choice.message : null;
  return message && message.content ? message.content : '';
}
