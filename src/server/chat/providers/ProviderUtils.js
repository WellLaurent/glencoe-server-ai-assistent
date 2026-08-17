const httpContext = require('express-http-context'); // must be the first required module

const { TextDecoder } = require('node:util');

const I18N = require('../../I18N');

exports.getAPIKey = function (input, providerName) {
  const apiKey = input.aiModel && typeof input.aiModel.apiKey === 'string' ? input.aiModel.apiKey.trim() : '';
  if (!apiKey) {
    throw new Error(t('ChatProvider.apiKeyMissing_provider', { provider: providerName }));
  }

  return apiKey;
};

exports.fetchProvider = async function (url, config, providerName) {
  try {
    return await fetch(url, config);
  } catch (error) {
    throw new Error(t('ChatProvider.connectionFailed_provider', { provider: providerName }));
  }
};

exports.createAssistantResponse = function (mode, content) {
  return {
    role: 'assistant',
    mode,
    content: content || ''
  };
};

exports.createChatMessages = function (input) {
  return getChatHistory(input).concat([
    {
      role: 'user',
      content: input.message
    }
  ]);
};

exports.createGeminiContents = function (input) {
  return getChatHistory(input).map(message => {
    return {
      role: message.role === 'assistant' ? 'model' : 'user',
      parts: [
        {
          text: message.content
        }
      ]
    };
  }).concat([
    {
      role: 'user',
      parts: [
        {
          text: input.message
        }
      ]
    }
  ]);
};

exports.readResponseBody = async function (response) {
  const text = await response.clone().text();

  try {
    return JSON.parse(text);
  } catch (error) {
    return { message: text };
  }
};

exports.getErrorMessage = function (body, response) {
  if (typeof body.error === 'string') {
    return body.error;
  }
  if (body.error && body.error.message) {
    return body.error.message;
  }

  return body.message || response.statusText || `HTTP ${response.status}`;
};

exports.checkHTTPError = async function (response, providerName) {
  if (response.ok) {
    return;
  }

  const body = await exports.readResponseBody(response);
  throw new Error(exports.getProviderErrorMessage(body, response, providerName));
};

exports.getProviderErrorMessage = function (body, response, providerName) {
  const detail = exports.getErrorMessage(body, response);
  const status = getProviderErrorStatus(body);

  if (response.status === 401 || response.status === 403 || status === 'UNAUTHENTICATED' || status === 'PERMISSION_DENIED') {
    return t('ChatProvider.apiKeyInvalid_provider', { provider: providerName });
  }

  if (response.status === 429 || status === 'RESOURCE_EXHAUSTED') {
    return t('ChatProvider.limitReached_provider', { provider: providerName });
  }

  if (response.status >= 500 || status === 'UNAVAILABLE') {
    return t('ChatProvider.providerUnavailable_provider', { provider: providerName });
  }

  return t('ChatProvider.requestFailed_provider_detail', {
    provider: providerName,
    detail
  });
};

exports.readSSEStream = async function (response, parseLine, onChunk) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const result = await reader.read();
    if (result.done) {
      break;
    }

    buffer += decoder.decode(result.value, { stream: true });
    buffer = readBufferedLines(buffer, parseLine, onChunk);
  }

  buffer += decoder.decode();
  readBufferedLines(`${buffer}\n`, parseLine, onChunk);
};

function readBufferedLines (buffer, parseLine, onChunk) {
  const lines = buffer.split(/\r?\n/);
  const rest = lines.pop();

  lines.forEach(line => {
    const chunk = parseLine(line);
    if (chunk) {
      onChunk(chunk);
    }
  });

  return rest;
}

function getProviderErrorStatus (body) {
  return body.error && body.error.status ? body.error.status : null;
}

function t (key, values) {
  return I18N.t(httpContext.get(I18N.CONTEXT), key, values);
}

function getChatHistory (input) {
  const history = input.context && Array.isArray(input.context.chatHistory) ? input.context.chatHistory : [];

  return history.filter(message => {
    return (message.role === 'user' || message.role === 'assistant') &&
      typeof message.content === 'string' &&
      message.content.trim().length > 0;
  }).map(message => {
    return {
      role: message.role,
      content: message.content
    };
  });
}
