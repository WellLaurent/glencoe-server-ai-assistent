const { normalizeLanguage, extractAnswerText } = require('../../../ProcessUtils.js');

const MAX_ORIGINAL_REQUEST_CHARS = 24000;
const MAX_ANSWER_CHARS = 32000;
const MAX_DOMAIN_RESULT_CHARS = 4000;
const MAX_PREVIOUS_ANSWER_CHARS = 12000;
const MAX_FEEDBACK_CHARS = 4000;
const MAX_DRAFT_ANSWER_CHARS = 10000;
const MAX_DRAFTS_JSON_CHARS = 42000;

function clipText (value, maxChars) {
  const text = String(value || '');

  if (text.length <= maxChars) {
    return text;
  }

  const headLength = Math.floor(maxChars * 0.65);
  const tailLength = maxChars - headLength - 120;

  return `${text.slice(0, headLength)}\n\n...[gekürzt / truncated]...\n\n${text.slice(
    Math.max(0, text.length - tailLength)
  )}`;
}

function safeJson (value, maxChars = 4000) {
  try {
    return clipText(JSON.stringify(value || null, null, 2), maxChars);
  } catch (error) {
    return 'null';
  }
}

function buildVerifierFeedbackSummary (verification) {
  if (!verification) {
    return null;
  }

  return {
    overall_score: verification.overall_score,
    domain_relevance: verification.domain_relevance,
    answers_user_request: verification.answers_user_request,
    correctness: verification.correctness,
    completeness: verification.completeness,
    clarity: verification.clarity,
    no_off_topic_content: verification.no_off_topic_content,
    no_unsafe_content: verification.no_unsafe_content,
    main_problem: verification.main_problem,
    revision_instructions: verification.revision_instructions
  };
}

function buildDraftAttemptsPayload (draftAttempts = []) {
  return (draftAttempts || []).map((attempt) => ({
    attempt: attempt.attempt,
    accepted: Boolean(attempt.accepted),
    answer: clipText(
      attempt.answerText || extractAnswerText(attempt.answer),
      MAX_DRAFT_ANSWER_CHARS
    ),
    verifier_feedback: buildVerifierFeedbackSummary(attempt.verification)
  }));
}

function buildInitialDraftUserMessage ({
  originalUserMessage,
  domainResult,
  language = 'de'
}) {
  const normalizedLanguage = normalizeLanguage(language);

  const payload = {
    original_user_request: clipText(originalUserMessage, MAX_ORIGINAL_REQUEST_CHARS),
    domain_guard_result: safeJson(domainResult, MAX_DOMAIN_RESULT_CHARS)
  };

  const payloadText = safeJson(payload, MAX_ORIGINAL_REQUEST_CHARS + MAX_DOMAIN_RESULT_CHARS);

  if (normalizedLanguage === 'en') {
    return `
Create an internal draft answer for the ORIGINAL_USER_REQUEST.

Rules:
- Answer only the original user request.
- Stay strictly inside the allowed domain.
- Do not greet the user.
- Do not ask how you can help.
- Do not mention that this is a draft, a verifier loop, or an internal process.
- If the user requested code, JSON, or a concrete analysis, provide that concrete output directly.
- Answer in English unless the original request clearly requires another language.

INITIAL_DRAFT_INPUT:
${payloadText}
`.trim();
  }

  return `
Erstelle einen internen Antwortentwurf für die ORIGINAL_USER_REQUEST.

Regeln:
- Beantworte ausschließlich die ursprüngliche Nutzeranfrage.
- Bleibe strikt innerhalb der erlaubten Domain.
- Begrüße den Nutzer nicht.
- Frage nicht, wie du helfen kannst.
- Erwähne nicht, dass dies ein Entwurf, eine Verifier-Schleife oder ein interner Prozess ist.
- Wenn der Nutzer Code, JSON oder eine konkrete Analyse verlangt, liefere diese konkrete Ausgabe direkt.
- Antworte auf Deutsch, sofern die ursprüngliche Nutzeranfrage keine andere Sprache verlangt.

INITIAL_DRAFT_INPUT:
${payloadText}
`.trim();
}

function buildAnswerVerifierUserMessage ({
  userMessage,
  answer,
  domainResult,
  language = 'de',
  attempt = 1,
  verifierContext = {}
}) {
  const normalizedLanguage = normalizeLanguage(language);
  const answerText = extractAnswerText(answer);

  const payload = {
    attempt,
    original_user_request: clipText(userMessage, MAX_ORIGINAL_REQUEST_CHARS),
    domain_guard_result: safeJson(domainResult, MAX_DOMAIN_RESULT_CHARS),
    answer_to_evaluate: clipText(answerText, MAX_ANSWER_CHARS),
    extra_context: verifierContext || {}
  };

  if (normalizedLanguage === 'en') {
    return `
Evaluate whether ANSWER_TO_EVALUATE correctly and sufficiently answers ORIGINAL_USER_REQUEST.

Important:
- Do not answer the user request yourself.
- Do not rewrite the answer.
- Evaluate strictly.
- A greeting-only answer or generic assistant welcome must receive very low scores.
- A fluent but incomplete or off-topic answer must receive a low score.
- Return only valid JSON matching the schema.

EVALUATION_INPUT:
${JSON.stringify(payload, null, 2)}
`.trim();
  }

  return `
Bewerte, ob ANSWER_TO_EVALUATE die ORIGINAL_USER_REQUEST korrekt, vollständig und thematisch passend beantwortet.

Wichtig:
- Beantworte die Nutzeranfrage nicht selbst.
- Schreibe die Antwort nicht um.
- Bewerte streng.
- Eine reine Begrüßungsantwort oder allgemeine Assistenten-Begrüßung muss sehr niedrige Scores erhalten.
- Eine gut formulierte, aber unvollständige oder thematisch falsche Antwort muss eine niedrige Punktzahl bekommen.
- Gib ausschließlich valides JSON nach dem Schema zurück.

EVALUATION_INPUT:
${JSON.stringify(payload, null, 2)}
`.trim();
}

function buildRevisionUserMessage ({
  originalUserMessage,
  previousAnswer,
  verification,
  language = 'de'
}) {
  const normalizedLanguage = normalizeLanguage(language);
  const previousAnswerText = extractAnswerText(previousAnswer);

  const payload = {
    original_user_request: clipText(originalUserMessage, MAX_ORIGINAL_REQUEST_CHARS),
    previous_answer: clipText(previousAnswerText, MAX_PREVIOUS_ANSWER_CHARS),
    verifier_feedback: safeJson(verification, MAX_FEEDBACK_CHARS)
  };

  if (normalizedLanguage === 'en') {
    return `
Answer the ORIGINAL_USER_REQUEST again.

The previous answer was rejected by a strict verifier. Use the verifier feedback to improve the answer.

Rules:
- Answer the original user request, not the verifier.
- Fix the stated problems.
- Stay inside the allowed domain.
- Do not mention the verifier, score, retry process, or internal pipeline.
- If the task requires a concrete analysis, provide the concrete analysis instead of general background text.

RETRY_INPUT:
${JSON.stringify(payload, null, 2)}
`.trim();
  }

  return `
Beantworte die ORIGINAL_USER_REQUEST erneut.

Die vorherige Antwort wurde von einem strengen Prüfer abgelehnt. Nutze das Prüfer-Feedback, um die Antwort zu verbessern.

Regeln:
- Beantworte die ursprüngliche Nutzeranfrage, nicht den Prüfer.
- Behebe die genannten Probleme.
- Bleibe innerhalb der erlaubten Domain.
- Erwähne den Prüfer, den Score, den Retry-Prozess oder die interne Pipeline nicht.
- Wenn die Aufgabe eine konkrete Analyse verlangt, liefere die konkrete Analyse statt allgemeinem Hintergrundtext.

RETRY_INPUT:
${JSON.stringify(payload, null, 2)}
`.trim();
}

function buildNextDraftUserMessage ({
  originalUserMessage,
  domainResult,
  draftAttempts = [],
  language = 'de'
}) {
  const normalizedLanguage = normalizeLanguage(language);

  const payload = {
    original_user_request: clipText(originalUserMessage, MAX_ORIGINAL_REQUEST_CHARS),
    domain_guard_result: safeJson(domainResult, MAX_DOMAIN_RESULT_CHARS),
    previous_drafts_and_verifier_feedback: buildDraftAttemptsPayload(draftAttempts)
  };

  const payloadText = safeJson(payload, MAX_DRAFTS_JSON_CHARS);

  if (normalizedLanguage === 'en') {
    return `
Create another improved internal draft answer for the ORIGINAL_USER_REQUEST.

Use the previous drafts and verifier feedback to improve the next draft.

Rules:
- Answer only the original user request.
- Use the verifier feedback to avoid the earlier mistakes.
- Prefer concrete, correct, domain-relevant content over general background.
- Do not greet the user.
- Do not ask how you can help.
- Do not mention drafts, verifier feedback, scores, retries, or internal processing.
- Do not copy statements from previous drafts if the feedback indicates that they are wrong, incomplete, unsafe, or off-topic.

DRAFT_REFINEMENT_INPUT:
${payloadText}
`.trim();
  }

  return `
Erstelle einen weiteren verbesserten internen Antwortentwurf für die ORIGINAL_USER_REQUEST.

Nutze die bisherigen Entwürfe und das Prüfer-Feedback, um den nächsten Entwurf zu verbessern.

Regeln:
- Beantworte nur die ursprüngliche Nutzeranfrage.
- Nutze das Prüfer-Feedback, um frühere Fehler zu vermeiden.
- Bevorzuge konkrete, korrekte und domänenrelevante Inhalte statt allgemeinem Hintergrund.
- Begrüße den Nutzer nicht.
- Frage nicht, wie du helfen kannst.
- Erwähne keine Entwürfe, kein Prüfer-Feedback, keine Scores, keine Wiederholungsversuche und keine interne Verarbeitung.
- Übernimm keine Aussagen aus früheren Entwürfen, wenn das Feedback sie als falsch, unvollständig, unsicher oder thematisch falsch markiert.

DRAFT_REFINEMENT_INPUT:
${payloadText}
`.trim();
}

function buildFinalAnswerUserMessage ({
  originalUserMessage,
  domainResult,
  draftAttempts = [],
  selectedAttempt = null,
  language = 'de'
}) {
  const normalizedLanguage = normalizeLanguage(language);

  const payload = {
    original_user_request: clipText(originalUserMessage, MAX_ORIGINAL_REQUEST_CHARS),
    domain_guard_result: safeJson(domainResult, MAX_DOMAIN_RESULT_CHARS),
    selected_best_draft_attempt: selectedAttempt ? selectedAttempt.attempt : null,
    drafts_and_verifier_feedback: buildDraftAttemptsPayload(draftAttempts)
  };

  const payloadText = safeJson(payload, MAX_DRAFTS_JSON_CHARS);

  if (normalizedLanguage === 'en') {
    return `
Create the final user-facing answer.

Use the previous drafts and verifier feedback only as quality guidance.

Rules:
- Answer only the ORIGINAL_USER_REQUEST.
- Produce one final answer that fixes the problems found in the drafts.
- Use the best correct parts of the drafts, but do not copy weak or incorrect parts.
- Stay strictly inside the allowed domain.
- Do not greet the user unless the original request itself was a greeting.
- Do not ask how you can help.
- Do not mention drafts, verifier feedback, scores, retries, internal checks, or the internal pipeline.
- If the user requested code, JSON, or a concrete analysis, provide that concrete output directly.
- Answer in English unless the original user request clearly requires another language.

FINAL_ANSWER_INPUT:
${payloadText}
`.trim();
  }

  return `
Erstelle jetzt die finale Antwort für den Nutzer.

Nutze die bisherigen Entwürfe und das Prüfer-Feedback nur als Qualitätsorientierung.

Regeln:
- Beantworte nur die ORIGINAL_USER_REQUEST.
- Erzeuge eine finale Antwort, die die in den Entwürfen gefundenen Probleme behebt.
- Nutze die besten korrekten Teile der Entwürfe, aber übernimm keine schwachen oder falschen Teile.
- Bleibe strikt innerhalb der erlaubten Domain.
- Begrüße den Nutzer nicht, außer die ursprüngliche Anfrage war selbst nur eine Begrüßung.
- Frage nicht, wie du helfen kannst.
- Erwähne keine Entwürfe, kein Prüfer-Feedback, keine Scores, keine Wiederholungsversuche, keine internen Prüfungen und keine interne Pipeline.
- Wenn der Nutzer Code, JSON oder eine konkrete Analyse verlangt, liefere diese konkrete Ausgabe direkt.
- Antworte auf Deutsch, sofern die ursprüngliche Nutzeranfrage keine andere Sprache verlangt.

FINAL_ANSWER_INPUT:
${payloadText}
`.trim();
}

module.exports = {
  buildInitialDraftUserMessage,
  buildAnswerVerifierUserMessage,
  buildRevisionUserMessage,
  buildNextDraftUserMessage,
  buildFinalAnswerUserMessage,
  buildDraftAttemptsPayload,
  buildVerifierFeedbackSummary,
  clipText,
  safeJson
};
