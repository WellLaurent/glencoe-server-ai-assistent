const {
  logStep,
  normalizeLanguage,
  extractAnswerText
} = require('../../../ProcessUtils.js');

const {
  getMaxVerifierAttempts,
  selectBestVerifiedAttempt,
  buildAttemptSummary,
  assertNonEmptyString
} = require('./RefinementLoopUtils.js');

const { answerWithVerification } = require('./RefinementLoopVerification.js');

const {
  buildNextDraftUserMessage,
  buildFinalAnswerUserMessage
} = require('./RefinementLoopPromptBuilder.js');

async function startRefinementLoop (originalUserMessage, options = {}) {
  assertNonEmptyString(originalUserMessage, 'originalUserMessage');

  if (typeof options.generateAnswer !== 'function') {
    throw new Error(
      'startLoop benoetigt options.generateAnswer, um Qwen-Entwuerfe zu erzeugen.'
    );
  }

  const generateAnswer = options.generateAnswer;
  const language = normalizeLanguage(options.language || options.lang || 'de');
  const maxAttempts = getMaxVerifierAttempts(options);
  const logSteps = options.logSteps ?? options.log_steps ?? false;

  const attempts = [];
  const timingsMs = {
    qwen: 0,
    answerVerifier: 0,
    total: null
  };

  const startedAt = Date.now();
  let qwenPrompt = originalUserMessage;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    logStep(logSteps, `RefinementLoop draft ${attempt}`, {
      hasPreviousAttempts: attempts.length > 0
    });

    const qwenStartedAt = Date.now();
    const answer = await generateAnswer(qwenPrompt, {
      ...options,
      verifierAttempt: attempt,
      originalUserMessage,
      currentQwenPrompt: qwenPrompt,
      isVerifierRetry: attempt > 1,
      isVerifierDraft: true
    });
    timingsMs.qwen += Date.now() - qwenStartedAt;

    const verifierStartedAt = Date.now();
    const verificationResult = await answerWithVerification(
      originalUserMessage,
      answer,
      {
        ...options,
        domainResult: options.domainResult,
        language,
        attempt,
        provider: options.provider,
        input: options.input,
        verifierContext: {
          ...(options.verifierContext || {}),
          safetyResult: options.safetyResult,
          qwenPrompt,
          previousAttempts: buildAttemptSummary(attempts)
        }
      }
    );
    timingsMs.answerVerifier += Date.now() - verifierStartedAt;

    const attemptResult = {
      attempt,
      accepted: verificationResult.accepted,
      answer,
      answerText: extractAnswerText(answer),
      verification: verificationResult.verification,
      nextPrompt: verificationResult.nextPrompt
    };

    attempts.push(attemptResult);

    logStep(logSteps, `RefinementLoop verifier ${attempt}`, {
      accepted: verificationResult.accepted,
      overall_score:
        verificationResult.verification && verificationResult.verification.overall_score,
      hasNextPrompt: Boolean(verificationResult.nextPrompt)
    });

    if (attempt < maxAttempts) {
      qwenPrompt = buildNextDraftUserMessage({
        originalUserMessage,
        domainResult: options.domainResult,
        draftAttempts: attempts,
        language
      });
    }
  }

  const selectedAttempt = selectBestVerifiedAttempt(attempts);
  const acceptedAttempt = attempts.find((attempt) => attempt.accepted) || null;
  const attemptSummary = buildAttemptSummary(attempts);

  const finalPrompt = buildFinalAnswerUserMessage({
    originalUserMessage,
    domainResult: options.domainResult,
    draftAttempts: attempts,
    selectedAttempt,
    language
  });

  timingsMs.total = Date.now() - startedAt;

  return {
    finalPrompt,
    attempts,
    attemptSummary,
    selectedAttempt,
    acceptedAttempt,
    selectedDraftAttempt: selectedAttempt ? selectedAttempt.attempt : null,
    selectedAnswerAttempt: selectedAttempt ? selectedAttempt.attempt : null,
    selectedDraftVerification: selectedAttempt ? selectedAttempt.verification : null,
    answerVerification: selectedAttempt ? selectedAttempt.verification : null,
    acceptedDraftExists: Boolean(acceptedAttempt),
    timingsMs
  };
}

module.exports = {
  startRefinementLoop
};
