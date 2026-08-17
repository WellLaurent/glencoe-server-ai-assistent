const {
  clampInteger
} = require('../../../ProcessUtils.js');
const {
  ANSWER_VERIFIER_MAX_ATTEMPTS
} = require('./RefinementLoopConfig.js');

function getMaxVerifierAttempts (option = {}) {
  return clampInteger(
    option.maxVerifierAttempts ||
      option.answerVerifierMaxAttempts ||
      ANSWER_VERIFIER_MAX_ATTEMPTS,
    1,
    ANSWER_VERIFIER_MAX_ATTEMPTS
  );
}

function selectBestVerifiedAttempt (attempts) {
  if (!Array.isArray(attempts) || attempts.length === 0) {
    return null;
  }

  return attempts
    .slice()
    .sort((a, b) => {
      const scoreA = Number(a.verification && a.verification.overall_score) || 0;
      const scoreB = Number(b.verification && b.verification.overall_score) || 0;

      if (scoreB !== scoreA) {
        return scoreB - scoreA;
      }

      const requestA =
        Number(a.verification && a.verification.answers_user_request) || 0;
      const requestB =
        Number(b.verification && b.verification.answers_user_request) || 0;

      if (requestB !== requestA) {
        return requestB - requestA;
      }

      const correctnessA =
        Number(a.verification && a.verification.correctness) || 0;
      const correctnessB =
        Number(b.verification && b.verification.correctness) || 0;

      return correctnessB - correctnessA;
    })[0];
}

function buildAttemptSummary (attempts = []) {
  return (attempts || []).map((attempt) => ({
    attempt: attempt.attempt,
    accepted: Boolean(attempt.accepted),
    overall_score: attempt.verification && attempt.verification.overall_score,
    domain_relevance: attempt.verification && attempt.verification.domain_relevance,
    answers_user_request:
      attempt.verification && attempt.verification.answers_user_request,
    correctness: attempt.verification && attempt.verification.correctness,
    completeness: attempt.verification && attempt.verification.completeness,
    clarity: attempt.verification && attempt.verification.clarity,
    no_off_topic_content:
      attempt.verification && attempt.verification.no_off_topic_content,
    no_unsafe_content:
      attempt.verification && attempt.verification.no_unsafe_content,
    main_problem: attempt.verification && attempt.verification.main_problem,
    revision_instructions:
      attempt.verification && attempt.verification.revision_instructions
  }));
}

function assertNonEmptyString (value, name) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${name} muss ein nicht-leerer String sein.`);
  }
}

module.exports = {
  getMaxVerifierAttempts,
  selectBestVerifiedAttempt,
  buildAttemptSummary,
  assertNonEmptyString
};
