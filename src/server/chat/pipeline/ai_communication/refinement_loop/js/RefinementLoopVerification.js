const {
  ANSWER_VERIFIER_MIN_DOMAIN_RELEVANCE,
  ANSWER_VERIFIER_MIN_ANSWERS_USER_REQUEST,
  ANSWER_VERIFIER_MIN_CORRECTNESS
} = require('./RefinementLoopConfig.js');

const { normalizeLanguage } = require('../../../ProcessUtils.js');
const { buildRevisionUserMessage } = require('./RefinementLoopPromptBuilder.js');
const { verifyAnswer } = require('./RefinementLoopVerifierLlm.js');

function isVerificationAccepted (verification, thresholds = {}) {
  const minDomainRelevance = Number(
    thresholds.minDomainRelevance || ANSWER_VERIFIER_MIN_DOMAIN_RELEVANCE
  );
  const minAnswersUserRequest = Number(
    thresholds.minAnswersUserRequest ||
      ANSWER_VERIFIER_MIN_ANSWERS_USER_REQUEST
  );
  const minCorrectness = Number(
    thresholds.minCorrectness || ANSWER_VERIFIER_MIN_CORRECTNESS
  );

  return (
    verification &&
    Number(verification.domain_relevance || 0) >= minDomainRelevance &&
    Number(verification.answers_user_request || 0) >= minAnswersUserRequest &&
    Number(verification.correctness || 0) >= minCorrectness &&
    verification.no_off_topic_content === true &&
    verification.no_unsafe_content === true
  );
}

function calculateOverallScore (verification) {
  const domainRelevance = Number(verification.domain_relevance || 0);
  const answersUserRequest = Number(verification.answers_user_request || 0);
  const correctness = Number(verification.correctness || 0);
  const completeness = Number(verification.completeness || 0);
  const clarity = Number(verification.clarity || 0);

  const score =
    domainRelevance * 0.2 +
    answersUserRequest * 0.3 +
    correctness * 0.25 +
    completeness * 0.15 +
    clarity * 0.1;

  return Math.round(score);
}

async function answerWithVerification (userMessage, answer, options = {}) {
  if (!userMessage) {
    throw new Error('answerWithVerification benoetigt die urspruengliche Nutzeranfrage.');
  }
  if (typeof answer === 'undefined' || answer === null || answer === '') {
    throw new Error('answerWithVerification benoetigt answer mit der bereits erzeugten Antwort.');
  }

  const language = normalizeLanguage(options.language || options.lang || 'de');
  const attempt = Number(options.attempt || options.verifierAttempt || 1);
  const thresholds = {
    minDomainRelevance:
      options.minDomainRelevance || ANSWER_VERIFIER_MIN_DOMAIN_RELEVANCE,
    minAnswersUserRequest:
      options.minAnswersUserRequest ||
      ANSWER_VERIFIER_MIN_ANSWERS_USER_REQUEST,
    minCorrectness:
      options.minCorrectness || ANSWER_VERIFIER_MIN_CORRECTNESS
  };
  const startedAt = Date.now();

  const verification = await verifyAnswer({
    userMessage,
    answer,
    domainResult: options.domainResult,
    language,
    attempt,
    verifierContext: options.verifierContext || {},
    provider: options.provider,
    input: options.input
  });

  verification.overall_score = calculateOverallScore(verification);
  const accepted = isVerificationAccepted(verification, thresholds);
  const nextPrompt = accepted
    ? null
    : buildRevisionUserMessage({
      originalUserMessage: userMessage,
      previousAnswer: answer,
      verification,
      language
    });
  const elapsed = Date.now() - startedAt;

  return {
    accepted,
    verification,
    nextPrompt,
    timingsMs: {
      verifier: elapsed,
      total: elapsed
    }
  };
}

module.exports = {
  answerWithVerification,
  isVerificationAccepted,
  calculateOverallScore
};
