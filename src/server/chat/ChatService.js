const { getProvider, getProviderId } = require('./ChatUtils');
const { startAIPipeline } = require('./pipeline/Process');

exports.sendMessage = async function (input) {
  const provider = getProvider(input);
  if (!provider) {
    throw new Error(`Unsupported AI model provider: ${getProviderId(input)}`);
  }

  const result = await startAIPipeline(input, {
    provider
  });

  return createResponse(result);
};

exports.streamMessage = async function (input, onChunk, onMetadata) {
  const provider = getProvider(input);
  if (!provider) {
    throw new Error(`Unsupported AI model provider: ${getProviderId(input)}`);
  }

  const result = await startAIPipeline(input, {
    provider,
    onChunk
  });

  if (result.blocked && result.answerText) {
    onChunk(result.answerText);
  }

  if (typeof onMetadata === 'function') {
    onMetadata(createMetadata(result));
  }
};

function createResponse (result) {
  return Object.assign({}, result.answer, {
    metadata: createMetadata(result)
  });
}

function createMetadata (result) {
  return Object.assign({}, result.metadata, {
    blocked: result.blocked,
    stoppedAt: result.stoppedAt,
    language: result.language,
    safety: result.safety,
    domain: result.domain,
    domainRoute: result.domainRoute,
    refinement: result.refinementResult
  });
}
