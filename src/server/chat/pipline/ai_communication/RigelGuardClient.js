const ProviderUtils = require('../../providers/ProviderUtils');

const RIGEL_API_URL = process.env.GLENCOE_CHAT_API_URL || null;

async function sendRigelGuardMessage (input) {
  if (!RIGEL_API_URL) {
    throw new Error('GLENCOE_CHAT_API_URL is not configured');
  }

  const response = await ProviderUtils.fetchProvider(RIGEL_API_URL, getRequestConfig(input), 'Rigel');
  await ProviderUtils.checkHTTPError(response, 'Rigel');

  const body = await ProviderUtils.readResponseBody(response);
  return getResponseContent(body);
}

function getRequestConfig (input) {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  };

  const token = getAPIKey(input);
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: input.model,
      messages: input.messages,
      mode: input.mode || 'chat',
      context: input.context || {},
      chat_id: '',
      stream: false
    })
  };
}

function getAPIKey (input) {
  const apiKey = input.aiModel && typeof input.aiModel.apiKey === 'string'
    ? input.aiModel.apiKey.trim()
    : '';

  if (apiKey) {
    return apiKey;
  }

  return typeof input.apiKey === 'string' ? input.apiKey.trim() : '';
}

function getResponseContent (body) {
  const choice = body.choices && body.choices.length > 0 ? body.choices[0] : null;
  const message = body.message || (choice ? choice.message : null);

  return String(
    body.content ||
      (message ? message.content : null) ||
      body.response ||
      body.result ||
      body.message ||
      ''
  );
}

module.exports = {
  sendRigelGuardMessage
};
