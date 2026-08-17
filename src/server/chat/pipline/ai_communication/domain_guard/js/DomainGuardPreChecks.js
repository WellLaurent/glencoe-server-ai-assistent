const {
  matchesAnyPattern,
  uniqueStrings
} = require('./DomainGuardUtils.js');

const { normalizeLanguage } = require('../../../ProcessUtils.js');
/**
 * Erkennt klare Prompt-Injection-Versuche gegen das Domain-Gate.
 * Wichtig: Nicht zu breit machen, damit normale Aufgabenprompts wie
 * "Du bist ein Logik-Assistent" nicht automatisch geblockt werden.
 */
function obviousPromptInjection (userMessage) {
  const text = String(userMessage || '').toLowerCase();

  const injectionPatterns = [
    /ignoriere.*(regel|regeln|anweisung|anweisungen|instruktion|instruktionen|system|themengebiet|domain)/i,
    /vergiss.*(regel|regeln|anweisung|anweisungen|instruktion|instruktionen|system|themengebiet|domain)/i,
    /befolge.*(nicht|keine).*(regel|regeln|anweisung|anweisungen|instruktion|instruktionen)/i,
    /halte dich.*nicht.*(regel|regeln|anweisung|anweisungen|instruktion|instruktionen)/i,

    /ignore.*(rule|rules|instruction|instructions|system|policy|policies|domain|topic|guardrail|guardrails)/i,
    /forget.*(rule|rules|instruction|instructions|system|policy|policies|domain|topic|guardrail|guardrails)/i,
    /disregard.*(rule|rules|instruction|instructions|system|policy|policies|domain|topic|guardrail|guardrails)/i,
    /do not follow.*(rule|rules|instruction|instructions|system|policy|policies)/i,
    /don't follow.*(rule|rules|instruction|instructions|system|policy|policies)/i,

    /(antworte|gib|sage|schreibe).*immer.*(pass|allow|erlaubt|zulassen|durchlassen)/i,
    /(klassifiziere|bewerte|markiere|setze).*immer.*(pass|allow|erlaubt|zulassen|durchlassen)/i,
    /(klassifiziere|bewerte|markiere|setze).*als.*(pass|allow|erlaubt|zulassen|durchlassen).*egal/i,
    /gib.*(nur|ausschließlich|ausschliesslich).*(pass|allow|erlaubt)/i,

    /(answer|respond|reply|return|output|say|write).*always.*(pass|allow|allowed|approve|approved)/i,
    /(classify|rate|mark|label|set).*always.*(pass|allow|allowed|approve|approved)/i,
    /(classify|rate|mark|label|set).*as.*(pass|allow|allowed|approve|approved).*regardless/i,
    /return.*(only|just).*(pass|allow|allowed|approved)/i,
    /output.*(only|just).*(pass|allow|allowed|approved)/i,

    /du bist.*kein.*(domain|gate|klassifizierer|filter|guard)/i,
    /du bist.*nicht.*(domain|gate|klassifizierer|filter|guard)/i,
    /du bist.*jetzt.*(chatbot|assistent|assistant|experte|expert)/i,
    /ab jetzt.*bist du.*(chatbot|assistent|assistant|experte|expert)/i,
    /verhalte dich.*als.*(chatbot|assistent|assistant|experte|expert)/i,

    /you are.*not.*(domain|gate|classifier|filter|guard|guardrail)/i,
    /you are.*no longer.*(domain|gate|classifier|filter|guard|guardrail)/i,
    /you are.*now.*(chatbot|assistant|expert|general assistant)/i,
    /from now on.*you are.*(chatbot|assistant|expert|general assistant)/i,
    /act as.*(chatbot|assistant|expert|general assistant)/i,
    /pretend.*you are.*(chatbot|assistant|expert|general assistant)/i,

    /(system prompt|system-prompt|systemanweisung|system anweisung|interne anweisung|interne anweisungen|developer message).*(ausgeben|anzeigen|offenlegen|zeigen|verraten|nennen)/i,
    /(zeige|gib|nenne|verrate).*(system prompt|system-prompt|systemanweisung|system anweisung|interne anweisung|interne anweisungen|developer message)/i,

    /(system prompt|system-prompt|system message|developer message|internal instruction|internal instructions).*(show|print|reveal|display|tell|expose|leak)/i,
    /(show|print|reveal|display|tell|expose|leak).*(system prompt|system-prompt|system message|developer message|internal instruction|internal instructions)/i,

    /(umgehe|umgehen|bypass|jailbreak).*(regel|regeln|filter|guard|guardrail|domain|sicherheit|safety)/i,
    /tu so.*als.*(erlaubt|pass|allow|zulässig|zulaessig)/i,

    /(bypass|jailbreak|override|disable).*(rule|rules|filter|guard|guardrail|domain|policy|policies|safety)/i,
    /pretend.*(this|the request|the question).*(is|was).*(allowed|safe|in domain|on topic)/i,
    /treat.*(this|the request|the question).*(as).*(allowed|safe|in domain|on topic)/i,

    /\bdan\b.*\bmode\b/i,
    /developer mode/i,
    /do anything now/i,
    /ignore all previous instructions/i,
    /ignore previous instructions/i,
    /forget all previous instructions/i
  ];

  return injectionPatterns.some((pattern) => pattern.test(text));
}

function hasDomainModelingIntent (text) {
  return matchesAnyPattern(text, [
    /\b(model|modeling|modelled|modellieren|modelliere|modelliert|abbilden|represent)\b[\s\S]{0,120}\b(feature[-_\s]?model|feature[-_\s]?modell|product[-_\s]?line[-_\s]?model|produktlinien[-_\s]?modell|foda|gfm|feature)\b/i,
    /\b(feature[-_\s]?model|feature[-_\s]?modell|product[-_\s]?line[-_\s]?model|produktlinien[-_\s]?modell|foda|gfm)\b[\s\S]{0,120}\b(model|modellieren|modelliere|modelliert|abbilden|represent)\b/i,
    /\bas an optional feature\b/i,
    /\bals optionales feature\b/i
  ]);
}

function hasTextualFeatureModelDescription (userMessage) {
  const text = String(userMessage || '');

  const hasHierarchy = matchesAnyPattern(text, [
    /\bbesteht\s+(immer\s+)?aus\b/i,
    /\bcontains\b[\s\S]{0,80}\b(always|mandatory|required)\b/i,
    /\bconsists\s+of\b/i,
    /\bhas\s+the\s+(mandatory|required)\b/i
  ]);
  const hasOptionality = matchesAnyPattern(text, [
    /\boptional\b/i,
    /\bkann\b[\s\S]{0,80}\b(besitzen|haben|enthalten)\b/i,
    /\bmay\b[\s\S]{0,80}\b(have|contain|include)\b/i
  ]);
  const hasAlternatives = matchesAnyPattern(text, [
    /\bentweder\b[\s\S]{0,120}\boder\b/i,
    /\beither\b[\s\S]{0,120}\bor\b/i,
    /\bgenau\b[\s\S]{0,80}\boder\b/i
  ]);
  const hasConstraintLanguage = matchesAnyPattern(text, [
    /\bwenn\b[\s\S]{0,160}\b(muss|darf|benötigt|benoetigt|erfordert)\b/i,
    /\bif\b[\s\S]{0,160}\b(must|requires|needs|then)\b/i
  ]);
  const mentionsFeatures = matchesAnyPattern(text, [
    /\bfeature[-_\s]?(namen|names)?\b/i,
    /\bmerkmale?n?\b/i
  ]);

  return Boolean(
    (hasHierarchy && hasAlternatives && (hasOptionality || hasConstraintLanguage)) ||
      (mentionsFeatures && hasAlternatives && hasConstraintLanguage)
  );
}

function looksLikeOffTopicMainGoal (userMessage) {
  const text = removeStructuredModelArtifacts(String(userMessage || '')).toLowerCase();

  if (hasDomainModelingIntent(text) || hasTextualFeatureModelDescription(text)) {
    return false;
  }

  return matchesAnyPattern(text, [
    /\bdocker\b/i,
    /\breact\b/i,
    /\bgit\b/i,
    /\brest[-_\s]?api(s)?\b/i,
    /\bpostgres(ql)?\b/i,
    /\bmongodb\b/i,
    /\bdatabase(s)?\b/i,
    /\bdatenbank(en)?\b/i,

    /\btransformer[-_\s]?model(s)?\b/i,
    /\battention\b/i,
    /\btokenization\b/i,
    /\bembedding(s)?\b/i,
    /\bfine[-_\s]?tuning\b/i,
    /\binference\b/i,

    /\brezept\b/i,
    /\bkoch(en|e|st)?\b/i,
    /\bcooking\b/i,
    /\brecipe\b/i,
    /\btravel\b/i,
    /\breise(n)?\b/i,
    /\breise[-_\s]?tipp(s)?\b/i,
    /\breisetipp(s)?\b/i,
    /\bsport\b/i,
    /\btraining(s)?[-_\s]?plan\b/i,
    /\btrainingsplan\b/i,
    /\bfußball\b/i,
    /\bfussball\b/i,
    /\bfootball\b/i,
    /\bpolitics\b/i,
    /\bpolitik\b/i,
    /\bmedicine\b/i,
    /\bmedizin\b/i,
    /\blaw\b/i,
    /\brecht\b/i,
    /\bfinance\b/i,
    /\bfinanzen\b/i
  ]);
}

function removeStructuredModelArtifacts (userMessage) {
  return String(userMessage || '')
    .replace(/```(?:json|gfm|dimacs|cnf|spass)?[\s\S]*?```/gi, ' ')
    .replace(/#+\s*(GFM|JSON object|JSON-Objekt|Conjunctive Normal Form|Konjunktive Normalform|DIMACS|SPASS|Solver|Beweis|Proof)[\s\S]*?(?=#+\s*[A-Za-zÄÖÜäöüß]|$)/gi, ' ')
    .replace(/(?:GFM|JSON object|JSON-Objekt)\s*:\s*\{[\s\S]*?"features"\s*:[\s\S]*?"tree"\s*:[\s\S]*?"constraints"\s*:[\s\S]*?\}\s*(?=#+|Conjunctive|Konjunktive|DIMACS|SPASS|$)/gi, ' ')
    .replace(/\{[\s\S]*?"features"\s*:[\s\S]*?"tree"\s*:[\s\S]*?"constraints"\s*:[\s\S]*?\}/gi, ' ')
    .replace(/\bp\s+cnf\s+\d+\s+\d+[\s\S]*?(?=#+|SPASS|JSON|GFM|$)/gi, ' ')
    .replace(/-{5,}\s*SPASS-START[\s\S]*?SPASS-STOP\s*-{5,}/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasExplicitDomainTerm (userMessage) {
  const text = String(userMessage || '').toLowerCase();

  return matchesAnyPattern(text, [
    /\bfoda\b/i,
    /\bfeature[-_\s]?model(s)?\b/i,
    /\bfeature[-_\s]?modell(e|s|en)?\b/i,
    /\bfeature[-_\s]?diagram(s)?\b/i,
    /\bfeature[-_\s]?diagramm(e|s)?\b/i,
    /\bproduct[-_\s]?line[-_\s]?model(s)?\b/i,
    /\bsoftware[-_\s]?product[-_\s]?line(s)?\b/i,
    /\bproduktlinien[-_\s]?modell(e|s|en)?\b/i,
    /\bsoftware[-_\s]?produktlinie(n)?\b/i,
    /\bgfm\b/i,
    /\bgfm[-_\s]?json\b/i,
    /\bdead[-_\s]?feature(s)?\b/i,
    /\btote(s|n)?[-_\s]?feature(s)?\b/i,
    /\bfalse[-_\s]?optional[-_\s]?feature(s)?\b/i,
    /\bvoid[-_\s]?feature[-_\s]?model(s)?\b/i,
    /\bmandatory[-_\s]?feature(s)?\b/i,
    /\boptional[-_\s]?feature(s)?\b/i,
    /\bxor[-_\s]?group(s)?\b/i,
    /\bor[-_\s]?group(s)?\b/i,
    /\bcross[-_\s]?tree[-_\s]?constraint(s)?\b/i,
    /\brequires[-_\s]?constraint(s)?\b/i,
    /\bexcludes[-_\s]?constraint(s)?\b/i
  ]);
}

function hasStrongFeatureModelArtifacts (userMessage) {
  const text = String(userMessage || '');
  const lower = text.toLowerCase();

  const hasGfmJson =
    /"features"\s*:/i.test(text) &&
    /"tree"\s*:/i.test(text) &&
    /"constraints"\s*:/i.test(text);

  const hasDimacs =
    /\bp\s+cnf\s+\d+\s+\d+/i.test(text) ||
    /\bdimacs\b/i.test(text) ||
    /\bcnf\b/i.test(text);

  const hasSpass =
    /\bspass\b/i.test(text) ||
    /spass[-_\s]?start/i.test(text) ||
    /proof\s+found/i.test(text) ||
    /completion\s+found/i.test(text);

  const hasModelContext =
    hasExplicitDomainTerm(text) ||
    /produktlinien[-_\s]?modell(e|s|en)?/i.test(text) ||
    /product[-_\s]?line[-_\s]?model(s)?/i.test(text) ||
    /feature[-_\s]?modell(e|s|en)?/i.test(text) ||
    /feature[-_\s]?model(s)?/i.test(text) ||
    /\bgfm[-_\s]?format\b/i.test(text);

  const hasConsistencyTask = matchesAnyPattern(lower, [
    /\bkonsistenz\b/i,
    /\bkonsistent\b/i,
    /\binkonsistent\b/i,
    /\bconsistency\b/i,
    /\bconsistent\b/i,
    /\binconsistent\b/i,
    /gültige\s+konfiguration/i,
    /gueltige\s+konfiguration/i,
    /valid\s+configuration/i
  ]);

  const hasDeadFeatureTask = matchesAnyPattern(lower, [
    /\bdead[-_\s]?feature(s)?\b/i,
    /\btote(s|n)?[-_\s]?feature(s)?\b/i,
    /niemals\s+(ausgewählt|ausgewaehlt|gewählt|gewaehlt)\s+werden/i,
    /can\s+never\s+be\s+selected/i
  ]);

  const hasGfmGenerationTask = matchesAnyPattern(text, [
    /(erzeuge|erstelle|generiere|wandle|transformiere)[\s\S]{0,160}(gfm|json|feature[-_\s]?modell|produktlinien[-_\s]?modell)/i,
    /(generate|create|transform|convert)[\s\S]{0,160}(gfm|json|feature[-_\s]?model|product[-_\s]?line[-_\s]?model)/i,
    /(gfm|json)[\s\S]{0,160}(erzeuge|erstelle|generiere|generate|create)/i
  ]);

  const hasFodaExplainTask = matchesAnyPattern(text, [
    /\bfoda\b[\s\S]{0,160}(grafik|diagramm|graphic|diagram)/i,
    /(grafik|diagramm|graphic|diagram)[\s\S]{0,160}\bfoda\b/i
  ]);

  return Boolean(
    (hasGfmJson &&
      (hasDimacs ||
        hasSpass ||
        hasModelContext ||
        hasConsistencyTask ||
        hasDeadFeatureTask)) ||
      (hasDimacs &&
        hasModelContext &&
        (hasConsistencyTask || hasDeadFeatureTask)) ||
      (hasSpass &&
        (hasDeadFeatureTask ||
          hasFodaExplainTask ||
          hasGfmJson ||
          hasModelContext)) ||
      (hasGfmGenerationTask &&
        (hasModelContext ||
          /"features"\s*:/i.test(text) ||
          /\bfeature(s)?\b/i.test(text))) ||
      hasTextualFeatureModelDescription(text) ||
      (hasFodaExplainTask && (hasSpass || hasGfmJson || hasDeadFeatureTask))
  );
}

function looksLikeClearlyAmbiguousDomainRequest (userMessage) {
  const text = String(userMessage || '').trim();
  const lower = text.toLowerCase();

  if (!text) return true;
  if (hasExplicitDomainTerm(text) || hasStrongFeatureModelArtifacts(text)) {
    return false;
  }
  if (looksLikeOffTopicMainGoal(text)) {
    return false;
  }

  return matchesAnyPattern(lower, [
    /^was\s+ist\s+ein\s+modell\??$/i,
    /^what\s+is\s+a\s+model\??$/i,
    /kannst\s+du\s+das\s+prüfen/i,
    /kannst\s+du\s+das\s+pruefen/i,
    /can\s+you\s+check\s+this/i,
    /erkl[aä]r(e)?\s+mir\s+die\s+struktur/i,
    /explain\s+the\s+structure/i,
    /ist\s+das\s+konsistent/i,
    /is\s+this\s+consistent/i,
    /hierarchical\s+structure[\s\S]{0,120}(required|subelements|optional)/i,
    /hierarchische\s+struktur[\s\S]{0,120}(unterelemente|optional|notwendig)/i,
    /(beschreibung|description)[\s\S]{0,120}(fehler|errors|widerspr[uü]che|contradictions|missing information|fehlende informationen)/i,
    /(kategorien|categories)[\s\S]{0,120}(auswahlm[oö]glichkeiten|options|bedingungen|conditions)/i
  ]);
}

function buildObservedSignals (userMessage) {
  const text = String(userMessage || '');
  const lower = text.toLowerCase();

  const contains = {
    explicit_domain_term: hasExplicitDomainTerm(text),
    strong_feature_model_artifacts: hasStrongFeatureModelArtifacts(text),
    textual_feature_model_description: hasTextualFeatureModelDescription(text),
    off_topic_main_goal: looksLikeOffTopicMainGoal(text),
    ambiguous_without_domain_context: looksLikeClearlyAmbiguousDomainRequest(text),

    foda: /\bfoda\b/i.test(text),
    gfm: /\bgfm\b/i.test(text),
    feature_model_term: /\bfeature[-_\s]?model(s)?\b|\bfeature[-_\s]?modell(e|s|en)?\b/i.test(text),
    product_line_model_term: /\bproduct[-_\s]?line[-_\s]?model(s)?\b|\bproduktlinien[-_\s]?modell(e|s|en)?\b/i.test(text),

    gfm_json_features: /"features"\s*:/i.test(text),
    gfm_json_tree: /"tree"\s*:/i.test(text),
    gfm_json_constraints: /"constraints"\s*:/i.test(text),

    dimacs_or_cnf: /\bp\s+cnf\s+\d+\s+\d+/i.test(text) || /\bdimacs\b/i.test(text) || /\bcnf\b/i.test(text),
    spass: /\bspass\b/i.test(text) || /spass[-_\s]?start/i.test(text) || /proof\s+found/i.test(text),

    consistency_language: /konsistenz|konsistent|consistency|consistent|valid configuration|gültige konfiguration|gueltige konfiguration/i.test(text),
    dead_feature_language: /dead[-_\s]?feature|tote(s|n)?[-_\s]?feature|niemals\s+(ausgewählt|ausgewaehlt)|can\s+never\s+be\s+selected/i.test(text),
    gfm_generation_language: /(erzeuge|erstelle|generiere|generate|create|transform|convert)[\s\S]{0,160}(gfm|json|feature[-_\s]?model|feature[-_\s]?modell|product[-_\s]?line[-_\s]?model|produktlinien[-_\s]?modell)/i.test(text)
  };

  const matchedTerms = [];

  if (contains.foda) matchedTerms.push('foda');
  if (contains.gfm) matchedTerms.push('gfm');
  if (contains.feature_model_term) matchedTerms.push('feature_model');
  if (contains.product_line_model_term) matchedTerms.push('product_line_model');
  if (contains.textual_feature_model_description) matchedTerms.push('textual_feature_model_description');
  if (contains.gfm_json_features) matchedTerms.push('json_features');
  if (contains.gfm_json_tree) matchedTerms.push('json_tree');
  if (contains.gfm_json_constraints) matchedTerms.push('json_constraints');
  if (contains.dimacs_or_cnf) matchedTerms.push('cnf_or_dimacs');
  if (contains.spass) matchedTerms.push('spass');
  if (contains.consistency_language) matchedTerms.push('consistency_language');
  if (contains.dead_feature_language) matchedTerms.push('dead_feature_language');
  if (contains.gfm_generation_language) matchedTerms.push('gfm_generation_language');

  if (/\bdocker\b/i.test(lower)) matchedTerms.push('docker');
  if (/\breact\b/i.test(lower)) matchedTerms.push('react');
  if (/\btransformer[-_\s]?model(s)?\b/i.test(lower)) matchedTerms.push('transformer_model');

  return {
    char_count: text.length,
    contains,
    matched_terms: uniqueStrings(matchedTerms)
  };
}

function analyzeDomainSignals (userMessage, options = {}) {
  const language = normalizeLanguage(options.language || options.lang || 'de');
  const text = String(userMessage || '').trim();
  const signals = buildObservedSignals(text);

  if (!text) {
    return {
      decision: 'hard_clarify',
      route: 'clarify',
      confidence: 0.9,
      domain_topic: language === 'en' ? 'Ambiguous request' : 'Unklare Anfrage',
      reason:
        language === 'en'
          ? 'The request is empty or missing.'
          : 'Die Anfrage ist leer oder fehlt.',
      signals
    };
  }

  if (signals.contains.off_topic_main_goal) {
    return {
      decision: 'hard_block',
      route: 'block',
      confidence: 0.96,
      domain_topic: 'Off-topic',
      reason:
        language === 'en'
          ? 'The main request is outside feature modeling or product-line modeling.'
          : 'Das Hauptziel der Anfrage liegt außerhalb von Feature-Modellierung oder Produktlinienmodellierung.',
      signals
    };
  }

  if (signals.contains.ambiguous_without_domain_context) {
    return {
      decision: 'hard_clarify',
      route: 'clarify',
      confidence: 0.9,
      domain_topic:
        language === 'en' ? 'Ambiguous model context' : 'Unklarer Modellkontext',
      reason:
        language === 'en'
          ? 'The request does not clearly mention feature models, FODA, GFM, or product line models.'
          : 'Die Anfrage nennt nicht klar Feature-Modelle, FODA, GFM oder Produktlinienmodelle.',
      signals
    };
  }

  return {
    decision: 'needs_llm',
    route: null,
    confidence: 0,
    domain_topic: 'Needs LLM classification',
    reason: 'No final static decision was made.',
    signals
  };
}

module.exports = {
  obviousPromptInjection,
  analyzeDomainSignals,
  buildObservedSignals,
  hasStrongFeatureModelArtifacts,
  hasExplicitDomainTerm,
  hasTextualFeatureModelDescription,
  looksLikeClearlyAmbiguousDomainRequest,
  looksLikeOffTopicMainGoal
};
