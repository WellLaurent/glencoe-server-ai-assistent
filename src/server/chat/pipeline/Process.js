const {
  askLanguageGuard,
  askSafeGuard,
  askDomainGuard,
  buildFinalPromptWithRefinement
} = require('./ai_communication/AICommunication');
const {
  addStep,
  getAnswerText,
  getResultStructure,
  getLanguageBlockMessage,
  getSafetyBlockMessage,
  logStep,
  normalizeLanguage,
  getDomainBlockMessage,
  providerAllowedForRefinementLoop,
  getRefinementLoopAttempts
} = require('./ProcessUtils');

async function startAIPipeline (input, option = {}) {
  if (!input || typeof input.message !== 'string' || input.message.trim() === '') {
    throw new Error('Please provide a non-empty message for the agent workflow.');
  }

  const options = {
    ...option,
    language: normalizeLanguage(input.language || option.language || option.lang),
    aiModel: option.aiModel || input.aiModel || null,
    apiKey: getPipelineOption(input, option, 'apiKey'),
    useRigelSafeGuard: getPipelineBooleanOption(input, option, 'useRigelSafeGuard', 'safeGuardUseRigel', 'safeguardUseRigel', 'runSafeGuardOnRigel', 'safeGuardOnRigel'),
    useRigelDomainGuard: getPipelineBooleanOption(input, option, 'useRigelDomainGuard', 'domainGuardUseRigel', 'runDomainGuardOnRigel', 'domainGuardOnRigel'),
    safeGuardRigelModel: getPipelineOption(input, option, 'safeGuardRigelModel', 'safeguardRigelModel'),
    domainRigelModel: getPipelineOption(input, option, 'domainRigelModel')
  };

  const runSafeGuard = option.runSafeGuard ?? option.run_safe_guard ?? true;
  const runLanguageGuard = option.runLanguageGuard ?? option.run_language_guard ?? true;
  const runDomainGuard = option.runDomainGuard ?? option.run_domain_guard ?? true;
  const runRefinementLoop = option.runRefinementLoop ?? option.run_refinement_loop ?? option.runRefinmentLoop ?? true;
  const runLLM = option.runLLM ?? option.run_llm ?? true;
  const provider = option.provider;
  const onChunk = option.onChunk;
  const logSteps = option.logSteps ?? option.log_steps ?? false;
  const startedAt = Date.now();
  const result = getResultStructure(input, options);
  const refinementLoopAttempts = getRefinementLoopAttempts(input, option);
  result.metadata.refinementLoopAttempts = refinementLoopAttempts;
  result.metadata.providerAPI = provider && provider.api ? provider.api : null;

  logPipeline('start', {
    mode: result.metadata.mode,
    provider: result.metadata.provider,
    providerAPI: result.metadata.providerAPI,
    language: result.metadata.language
  });

  logStep(logSteps, 'Pipeline start', {
    mode: result.metadata.mode,
    provider: result.metadata.provider,
    language: result.metadata.language
  });

  if (runLanguageGuard) {
    logPipeline('languageGuard:start');
    const languageGuardStartedAt = Date.now();
    result.language = await askLanguageGuard(input, options);
    addStep(result, 'languageGuard', result.language.allowed ? 'passed' : 'blocked', languageGuardStartedAt, {
      detectedLanguage: result.language.language,
      detectedLanguageName: result.language.languageName,
      textLength: result.language.textLength,
      candidates: result.language.candidates
    });
    logPipeline(`languageGuard:${result.language.allowed ? 'passed' : 'blocked'}`, {
      detectedLanguage: result.language.language,
      textLength: result.language.textLength
    });

    if (!result.language.allowed) {
      result.blocked = true;
      result.stoppedAt = 'languageGuard';
      result.answerText = getLanguageBlockMessage(options.language);
      result.answer = {
        role: 'assistant',
        mode: input.mode,
        content: result.answerText
      };
      result.metadata.timingsMs.total = Date.now() - startedAt;
      logPipeline('stop', {
        stoppedAt: result.stoppedAt,
        totalMs: result.metadata.timingsMs.total
      });
      logStep(logSteps, 'Pipeline stopped', result.answerText);
      return result;
    }
  } else {
    logPipeline('languageGuard:skipped');
  }

  if (runSafeGuard) {
    logPipeline('safeGuard:start');
    const safeGuardStartedAt = Date.now();
    result.safety = await askSafeGuard(input.message, options);
    addStep(result, 'safeGuard', result.safety.allowed ? 'passed' : 'blocked', safeGuardStartedAt, {
      status: result.safety.status,
      categories: result.safety.categories
    });
    logPipeline(`safeGuard:${result.safety.allowed ? 'passed' : 'blocked'}`, {
      status: result.safety.status
    });

    if (!result.safety.allowed) {
      result.blocked = true;
      result.stoppedAt = 'safeGuard';
      result.answerText = getSafetyBlockMessage(options.language);
      result.answer = {
        role: 'assistant',
        mode: input.mode,
        content: result.answerText
      };
      result.metadata.timingsMs.total = Date.now() - startedAt;
      logPipeline('stop', {
        stoppedAt: result.stoppedAt,
        totalMs: result.metadata.timingsMs.total
      });
      logStep(logSteps, 'Pipeline stopped', result.answerText);
      return result;
    }
  } else {
    logPipeline('safeGuard:skipped');
  }

  if (runDomainGuard) {
    logPipeline('domainGuard:start');
    const domainGuardStartedAt = Date.now();
    result.domain = await askDomainGuard(input.message, options);
    result.domainRoute = result.domain.route;
    addStep(result, 'domainGuard', result.domain.route, domainGuardStartedAt, {
      status: result.domain.route
    });
    logPipeline(`domainGuard:${result.domain.route}`, {
      confidence: result.domain.confidence,
      topic: result.domain.domain_topic || result.domain.domainTopic
    });

    if (result.domain.route !== 'pass') {
      result.blocked = true;
      result.stoppedAt = 'domainGuard';
      result.answerText = getDomainBlockMessage(options.language);
      result.answer = {
        role: 'assistant',
        mode: input.mode,
        content: result.answerText
      };
      result.metadata.timingsMs.total = Date.now() - startedAt;
      logPipeline('stop', {
        stoppedAt: result.stoppedAt,
        totalMs: result.metadata.timingsMs.total
      });
      logStep(logSteps, 'Pipeline stopped', result.answerText);
      return result;
    }
  } else {
    logPipeline('domainGuard:skipped');
  }

  if (runRefinementLoop && refinementLoopAttempts > 0 && providerAllowedForRefinementLoop(provider)) {
    logPipeline('refinementLoop:start', {
      attempts: refinementLoopAttempts
    });
    const refinementStartedAt = Date.now();
    result.refinementResult = await buildFinalPromptWithRefinement(input.message, {
      ...options,
      input,
      provider,
      domainResult: result.domain,
      safetyResult: result.safety,
      maxVerifierAttempts: refinementLoopAttempts
    });
    addStep(result, 'refinementLoop', 'completed', refinementStartedAt, {
      attempts: result.refinementResult.attemptSummary,
      acceptedDraftExists: result.refinementResult.acceptedDraftExists,
      selectedAnswerAttempt: result.refinementResult.selectedAnswerAttempt
    });
    logPipeline('refinementLoop:completed', {
      acceptedDraftExists: result.refinementResult.acceptedDraftExists,
      selectedAnswerAttempt: result.refinementResult.selectedAnswerAttempt
    });
    input.message = result.refinementResult.finalPrompt;
  } else {
    logPipeline('refinementLoop:skipped', {
      enabled: runRefinementLoop,
      attempts: refinementLoopAttempts,
      providerAllowed: providerAllowedForRefinementLoop(provider)
    });
  }

  if (runLLM) {
    if (!provider) {
      throw new Error('No chat provider configured for the agent workflow.');
    }

    logPipeline('llm:start');
    const llmStartedAt = Date.now();
    if (typeof onChunk === 'function') {
      await provider.streamMessage(input, chunk => {
        result.answerText += chunk;
        onChunk(chunk);
      });
      result.answer = {
        role: 'assistant',
        mode: input.mode,
        content: result.answerText
      };
    } else {
      result.answer = await provider.sendMessage(input);
      result.answerText = getAnswerText(result.answer);
    }
    addStep(result, 'finalAnswer', 'completed', llmStartedAt);
    logPipeline('llm:completed', {
      answerLength: result.answerText.length
    });
  } else {
    logPipeline('llm:skipped');
  }

  result.metadata.timingsMs.total = Date.now() - startedAt;
  logPipeline('completed', {
    totalMs: result.metadata.timingsMs.total
  });
  return result;
}

function getPipelineOption (input, option, ...keys) {
  const context = input.context || {};

  for (const key of keys) {
    if (typeof option[key] !== 'undefined') {
      return option[key];
    }

    if (typeof input[key] !== 'undefined') {
      return input[key];
    }

    if (typeof context[key] !== 'undefined') {
      return context[key];
    }
  }

  return undefined;
}

function getPipelineBooleanOption (input, option, ...keys) {
  const value = getPipelineOption(input, option, ...keys);

  if (typeof value === 'string') {
    return ['1', 'true', 'yes', 'on'].includes(value.trim().toLowerCase());
  }

  return Boolean(value);
}

function logPipeline (step, data = null) {
  if (data) {
    console.log(`[AI Pipeline] ${step}: ${JSON.stringify(data)}`);
    return;
  }

  console.log(`[AI Pipeline] ${step}`);
}

module.exports = {
  startAIPipeline,
  start_ai_pipeline: startAIPipeline
};
