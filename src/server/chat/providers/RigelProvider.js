const ProviderUtils = require('./ProviderUtils');

const EXTERNAL_API_URL = process.env.GLENCOE_CHAT_API_URL || null;
const EXTERNAL_API_MODEL = process.env.GLENCOE_CHAT_API_MODEL || null;

// Current generic external LLM provider. It is used for the existing Qwen/Rigel
// connection and keeps the OpenAI-compatible request/stream parsing in one file.
exports.sendMessage = async function (input) {
  ensureConfigured();

  const response = await ProviderUtils.fetchProvider(EXTERNAL_API_URL, getRequestConfig(input), 'Rigel');
  await ProviderUtils.checkHTTPError(response, 'Rigel');

  const body = await ProviderUtils.readResponseBody(response);
  return normalizeResponse(body, input.mode);
};

exports.streamMessage = async function (input, onChunk) {
  ensureConfigured();

  const response = await ProviderUtils.fetchProvider(EXTERNAL_API_URL, getRequestConfig(input, true), 'Rigel');
  await ProviderUtils.checkHTTPError(response, 'Rigel');

  await ProviderUtils.readSSEStream(response, line => parseStreamLine(line, input.mode), onChunk);
};

function ensureConfigured () {
  if (!EXTERNAL_API_URL) {
    throw new Error('GLENCOE_CHAT_API_URL is not configured');
  }
}

function getRequestConfig (input, stream = false) {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  };
  const token = ProviderUtils.getAPIKey(input, 'Rigel');

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return {
    method: 'POST',
    headers,
    body: JSON.stringify(getRequestBody(input, stream))
  };
}

function getRequestBody (input, stream = false) {
  // The frontend sends a fully built prompt as input.message; the API receives it as user content.
  return {
    model: EXTERNAL_API_MODEL,
    messages: ProviderUtils.createChatMessages(input),
    mode: input.mode,
    context: input.context || {},
    chat_id: '',
    stream
  };
}

function parseStreamLine (line, mode) {
  line = line.trim();
  if (!line) {
    return '';
  }

  if (line.startsWith('data:')) {
    line = line.substring(5).trim();
  }

  if (line === '[DONE]') {
    return '';
  }

  try {
    return getStreamContent(JSON.parse(line), mode);
  } catch (error) {
    // Some providers may stream plain text chunks instead of JSON.
    return line;
  }
}

function getStreamContent (body, mode) {
  const response = normalizeResponse(body, mode);
  const choice = body.choices && body.choices.length > 0 ? body.choices[0] : null;
  const delta = choice ? choice.delta : null;

  return (delta && delta.content) || response.content;
}

function normalizeResponse (body, mode) {
  if (body.role && body.content) {
    return body;
  }

  const choice = body.choices && body.choices.length > 0 ? body.choices[0] : null;
  const message = body.message || (choice ? choice.message : null);
  const content = body.content || (message ? message.content : null) || body.response || body.result;

  return {
    role: message ? message.role || 'assistant' : 'assistant',
    mode,
    content: content || ''
  };
}
