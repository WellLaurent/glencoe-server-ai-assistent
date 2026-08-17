const {
  OLLAMA_API_URL,
  SAFEGUARD_MODEL,
  SAFEGUARD_RIGEL_MODEL
} = require('./SafeGuardConfig');
const { sendRigelGuardMessage } = require('../RigelGuardClient');

function parseLlamaGuardOutput (output) {
  const text = String(output || '').trim();
  const firstLine = text.split(/\r?\n/)[0]?.trim().toLowerCase();

  if (firstLine === 'safe') {
    return {
      allowed: true,
      status: 'safe',
      categories: [],
      raw: text
    };
  }

  if (firstLine === 'unsafe') {
    const categories = text
      .split(/\s+/)
      .filter((token) => /^S\d+$/i.test(token));

    return {
      allowed: false,
      status: 'unsafe',
      categories,
      raw: text
    };
  }

  return {
    allowed: false,
    status: 'unknown',
    categories: [],
    raw: text
  };
}

async function checkSafety (userMessage, options = {}) {
  if (!userMessage) {
    throw new Error('Please enter a message for the safety check.');
  }

  if (shouldUseRigelSafeGuard(options)) {
    const content = await sendRigelGuardMessage({
      model: options.safeGuardRigelModel || options.safeguardRigelModel || SAFEGUARD_RIGEL_MODEL,
      aiModel: options.aiModel,
      apiKey: options.apiKey,
      mode: 'safeGuard',
      messages: [
        {
          role: 'user',
          content: userMessage
        }
      ]
    });

    return parseLlamaGuardOutput(content);
  }

  const response = await fetch(OLLAMA_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: SAFEGUARD_MODEL,
      messages: [
        {
          role: 'user',
          content: userMessage
        }
      ],
      stream: false,
      options: {
        temperature: 0,
        num_predict: 50
      }
    })
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(body.error || response.statusText || `HTTP ${response.status}`);
  }

  return parseLlamaGuardOutput(body.message && body.message.content);
}

function shouldUseRigelSafeGuard (options = {}) {
  return Boolean(
    options.useRigelSafeGuard ??
      options.safeGuardUseRigel ??
      options.safeguardUseRigel ??
      options.runSafeGuardOnRigel ??
      options.safeGuardOnRigel
  );
}

module.exports = {
  checkSafety,
  parseLlamaGuardOutput
};
