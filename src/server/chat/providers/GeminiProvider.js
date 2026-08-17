const ProviderUtils = require('./ProviderUtils');

const API_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const MODEL = process.env.GLENCOE_GEMINI_MODEL || 'gemini-2.0-flash';

exports.sendMessage = async function (input) {
  const response = await ProviderUtils.fetchProvider(getAPIUrl(input, 'generateContent'), getRequestConfig(input), 'Gemini');
  await ProviderUtils.checkHTTPError(response, 'Gemini');

  const body = await ProviderUtils.readResponseBody(response);
  return ProviderUtils.createAssistantResponse(input.mode, getResponseContent(body));
};

exports.streamMessage = async function (input, onChunk) {
  const response = await ProviderUtils.fetchProvider(getAPIUrl(input, 'streamGenerateContent', true), getRequestConfig(input, true), 'Gemini');
  await ProviderUtils.checkHTTPError(response, 'Gemini');

  await ProviderUtils.readSSEStream(response, parseStreamLine, onChunk);
};

function getAPIUrl (input, method, stream = false) {
  const params = new URLSearchParams({
    key: ProviderUtils.getAPIKey(input, 'Gemini')
  });

  if (stream) {
    params.set('alt', 'sse');
  }

  return `${API_BASE_URL}/${MODEL}:${method}?${params.toString()}`;
}

function getRequestConfig (input, stream = false) {
  return {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: stream ? 'text/event-stream' : 'application/json'
    },
    body: JSON.stringify({
      contents: ProviderUtils.createGeminiContents(input)
    })
  };
}

function parseStreamLine (line) {
  line = line.trim();
  if (!line || !line.startsWith('data:')) {
    return '';
  }

  return getResponseContent(JSON.parse(line.substring(5).trim()));
}

function getResponseContent (body) {
  const candidates = body.candidates || [];

  return candidates.map(candidate => {
    const parts = candidate.content && candidate.content.parts ? candidate.content.parts : [];
    return parts.map(part => part.text || '').join('');
  }).join('');
}
