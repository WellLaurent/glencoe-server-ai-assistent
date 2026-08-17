const { checkLanguage } = require('./language_guard/LanguageGuard');
const { checkSafety } = require('./safe_guard/SafeGuard');
const { checkDomain } = require('./domain_guard/DomainGuard');
const {
  startRefinementLoop
} = require('./refinement_loop/js/RefinementLoopIndex');

async function askLanguageGuard (input, option = {}) {
  if (!input) {
    throw new Error('Please enter a prompt for LanguageGuard.');
  }

  return checkLanguage(input, option);
}

async function askSafeGuard (message, option = {}) {
  if (!message) {
    throw new Error('Please enter a message for SageGuard.');
  }

  const response = await checkSafety(message, option);

  return response;
}

async function askDomainGuard (message, option = {}) {
  if (!message) {
    throw new Error('Please enter a message for DomainGuard.');
  }

  const response = await checkDomain(message, option);

  return response;
}

async function buildFinalPromptWithRefinement (message, options = {}) {
  if (!message) {
    throw new Error('Please enter a message for RefinementLoop.');
  }
  if (!options.provider) {
    throw new Error('RefinementLoop requires the selected chat provider.');
  }
  if (!options.input) {
    throw new Error('RefinementLoop requires the original chat input.');
  }

  return startRefinementLoop(message, {
    ...options,
    generateAnswer: async prompt => {
      return options.provider.sendMessage(createInternalProviderInput(options.input, prompt));
    }
  });
}

function createInternalProviderInput (input, message) {
  return Object.assign({}, input, {
    message,
    stream: false,
    context: Object.assign({}, input.context || {}, {
      chatHistory: []
    })
  });
}

module.exports = {
  askLanguageGuard,
  askSafeGuard,
  askDomainGuard,
  buildFinalPromptWithRefinement
};
