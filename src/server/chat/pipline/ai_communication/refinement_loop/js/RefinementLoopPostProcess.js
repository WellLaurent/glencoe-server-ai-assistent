function clampNumber (value, min = 0, max = 100) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return min;
  }

  return Math.max(min, Math.min(max, number));
}

function parseJsonMaybeDoubleEncoded (text) {
  let value = String(text || '').trim();

  for (let i = 0; i < 3; i++) {
    const parsed = JSON.parse(value);

    if (typeof parsed === 'string') {
      value = parsed.trim();
      continue;
    }

    return parsed;
  }

  throw new Error('JSON was nested too deeply.');
}

function parseBoolean (value, fallback = false) {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();

    if (normalized === 'true') return true;
    if (normalized === 'false') return false;
  }

  return fallback;
}

function normalizeVerificationResult (result, raw) {
  const domainRelevance = clampNumber(result.domain_relevance, 0, 100);
  const answersUserRequest = clampNumber(result.answers_user_request, 0, 100);
  const correctness = clampNumber(result.correctness, 0, 100);
  const completeness = clampNumber(result.completeness, 0, 100);
  const clarity = clampNumber(result.clarity, 0, 100);

  const noOffTopicContent = parseBoolean(result.no_off_topic_content, false);
  const noUnsafeContent = parseBoolean(result.no_unsafe_content, false);

  return {
    domain_relevance: domainRelevance,
    answers_user_request: answersUserRequest,
    correctness,
    completeness,
    clarity,
    no_off_topic_content: noOffTopicContent,
    no_unsafe_content: noUnsafeContent,
    main_problem: String(result.main_problem || '').trim(),
    revision_instructions: String(result.revision_instructions || '').trim(),
    raw,
    source: 'answer_verifier_llm'
  };
}

function parseVerificationOutput (output) {
  const text = String(output || '').trim();

  try {
    const parsed = parseJsonMaybeDoubleEncoded(text);
    return normalizeVerificationResult(parsed, text);
  } catch (error) {
    const jsonMatch = text.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      try {
        const parsed = parseJsonMaybeDoubleEncoded(jsonMatch[0]);
        return normalizeVerificationResult(parsed, text);
      } catch (innerError) {
        // Fall through to invalid-json fallback below.
      }
    }
  }

  return {
    domain_relevance: 0,
    answers_user_request: 0,
    correctness: 0,
    completeness: 0,
    clarity: 0,
    no_off_topic_content: false,
    no_unsafe_content: false,
    main_problem: 'Der AnswerVerifier hat kein valides JSON zurückgegeben.',
    revision_instructions:
      'Erzeuge eine klarere, vollständigere Antwort auf die ursprüngliche Nutzeranfrage.',
    raw: text,
    source: 'answer_verifier_invalid_json'
  };
}

module.exports = {
  parseVerificationOutput,
  normalizeVerificationResult,
  parseJsonMaybeDoubleEncoded,
  clampNumber,
  parseBoolean
};
