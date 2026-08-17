const path = require('node:path');

// The verifier uses the same chat provider as the final answer. This config only
// keeps prompt paths and scoring thresholds for the refinement loop itself.
const ANSWER_VERIFIER_PROMPT_PATH = path.join(
  __dirname,
  '..',
  'refinement_loop_system_prompts'
);

const ANSWER_VERIFIER_MAX_ATTEMPTS = Math.max(
  0,
  Number.parseInt(process.env.ANSWER_VERIFIER_MAX_ATTEMPTS || '5', 10) || 5
);

const ANSWER_VERIFIER_MIN_OVERALL_SCORE = Number(
  process.env.ANSWER_VERIFIER_MIN_OVERALL_SCORE || 90
);

const ANSWER_VERIFIER_MIN_DOMAIN_RELEVANCE = Number(
  process.env.ANSWER_VERIFIER_MIN_DOMAIN_RELEVANCE || 90
);

const ANSWER_VERIFIER_MIN_ANSWERS_USER_REQUEST = Number(
  process.env.ANSWER_VERIFIER_MIN_ANSWERS_USER_REQUEST || 85
);

const ANSWER_VERIFIER_MIN_CORRECTNESS = Number(
  process.env.ANSWER_VERIFIER_MIN_CORRECTNESS || 85
);

module.exports = {
  ANSWER_VERIFIER_PROMPT_PATH,
  ANSWER_VERIFIER_MAX_ATTEMPTS,
  ANSWER_VERIFIER_MIN_OVERALL_SCORE,
  ANSWER_VERIFIER_MIN_DOMAIN_RELEVANCE,
  ANSWER_VERIFIER_MIN_ANSWERS_USER_REQUEST,
  ANSWER_VERIFIER_MIN_CORRECTNESS
};
