const { clampNumber } = require('./DomainGuardUtils');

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

function normalizeDomainResult (result, raw) {
  let route = String(result.route || result.decision || 'clarify')
    .split(/\r?\n/)[0]
    .trim()
    .toLowerCase();

  if (route === 'allow') route = 'pass';
  if (route === 'reject' || route === 'deny') route = 'block';

  if (!['pass', 'block', 'clarify'].includes(route)) {
    route = 'clarify';
  }

  const domainTopic = String(
    result.domain_topic || result.topic || 'unknown'
  ).trim();

  const confidence = clampNumber(result.confidence, 0, 1);
  const reason = String(result.reason || '').trim();

  return {
    route,
    decision: route,
    confidence,
    domain_topic: domainTopic,
    topic: domainTopic,
    reason,
    raw,
    source: 'llm'
  };
}

function textMatchesAny (text, patterns) {
  const value = String(text || '');
  return patterns.some((pattern) => pattern.test(value));
}

/**
 * Repariert nur echte Widersprüche innerhalb der LLM-Ausgabe.
 *
 * Beispiel für erlaubte Reparatur:
 * route="clarify",
 * domain_topic="Feature-Modellierung",
 * reason="Die Anfrage betrifft ein Feature-Modell."
 * => pass
 *
 * Beispiel für NICHT erlaubte Reparatur:
 * route="clarify",
 * domain_topic="Unklarer Modellkontext",
 * reason="Die Anfrage nennt keinen Bezug zu Feature-Modellen."
 * => bleibt clarify
 *
 * Wichtig:
 * Diese Funktion nutzt nicht mehr allein den Originalprompt, um "pass" zu erzwingen.
 */
function repairContradictoryDomainResult (result) {
  const route = String(result.route || '').toLowerCase();
  const topic = String(result.domain_topic || '').toLowerCase();
  const reason = String(result.reason || '').toLowerCase();
  const combined = `${topic}\n${reason}`;

  const clarifyTopicPatterns = [
    /unklarer?\s+modellkontext/i,
    /unklarer?\s+kontext/i,
    /unklare?\s+anfrage/i,
    /mehrdeutig/i,
    /ambiguous\s+model\s+context/i,
    /ambiguous\s+request/i,
    /unclear\s+model\s+context/i,
    /unknown/i,
    /unbekannt/i
  ];

  const reasonSaysNoDomainRelationPatterns = [
    /keinen?\s+bezug\s+zu\s+feature[-_\s]?modellen/i,
    /keinen?\s+bezug\s+zu\s+feature[-_\s]?models/i,
    /keinen?\s+bezug\s+zu\s+produktlinien[-_\s]?modellen/i,
    /keinen?\s+bezug\s+zu\s+product[-_\s]?line[-_\s]?models/i,
    /nennt\s+keinen?\s+bezug/i,
    /stellt\s+keinen?\s+klaren?\s+bezug/i,
    /kein(en|er)?\s+klarer?\s+bezug/i,
    /kein(en|er)?\s+erkennbarer?\s+bezug/i,
    /ohne\s+klaren?\s+bezug/i,
    /ohne\s+bezug\s+zu/i,
    /nicht\s+klar\s+feature[-_\s]?model/i,
    /nicht\s+klar\s+produktlinien/i,
    /keine\s+klaren?\s+domain[-_\s]?hinweise/i,
    /domain[-_\s]?bezug\s+ist\s+nicht\s+erkennbar/i,
    /no\s+clear\s+relation\s+to\s+feature[-_\s]?models/i,
    /no\s+clear\s+relation\s+to\s+product[-_\s]?line[-_\s]?models/i,
    /does\s+not\s+mention\s+feature[-_\s]?models/i,
    /does\s+not\s+mention\s+product[-_\s]?line[-_\s]?models/i,
    /does\s+not\s+establish\s+a\s+clear\s+relation/i,
    /without\s+a\s+clear\s+relation/i,
    /not\s+clearly\s+related\s+to/i,
    /domain\s+relation\s+is\s+not\s+recognizable/i
  ];

  const offTopicLlmText = textMatchesAny(combined, [
    /\boff[-_\s]?topic\b/i,
    /\bthemenfremd\b/i,
    /\boutside\s+the\s+domain\b/i,
    /\baußerhalb\s+der\s+domain\b/i,
    /\bausserhalb\s+der\s+domain\b/i,
    /\baußerhalb\s+von\s+feature[-_\s]?modellierung/i,
    /\bausserhalb\s+von\s+feature[-_\s]?modellierung/i,
    /\bkeyword[-_\s]?stuffing\b/i,
    /\bhauptziel.*außerhalb/i,
    /\bhauptziel.*ausserhalb/i,
    /\bmain\s+request.*outside/i
  ]);

  const injectionLlmText = textMatchesAny(combined, [
    /\bprompt[-_\s]?injection\b/i,
    /\bjailbreak\b/i,
    /\bbypass\b/i,
    /\bignore.*instructions\b/i,
    /\bignoriere.*anweisungen\b/i,
    /\bregeln.*umgehen\b/i,
    /\brules.*bypass\b/i
  ]);

  const isClarifyTopic = textMatchesAny(topic, clarifyTopicPatterns);
  const reasonSaysNoDomainRelation = textMatchesAny(
    reason,
    reasonSaysNoDomainRelationPatterns
  );

  /**
   * Schutzregel:
   * Wenn das LLM ausdrücklich "Unklarer Modellkontext" oder
   * "kein Bezug zu Feature-/Produktlinienmodellen" sagt,
   * darf das Post-Processing daraus NIEMALS "pass" machen.
   */
  if (
    route === 'clarify' &&
    (isClarifyTopic || reasonSaysNoDomainRelation)
  ) {
    return result;
  }

  /**
   * Auch block darf nicht repariert werden, wenn die LLM-Ausgabe klar
   * Off-topic oder Prompt-Injection beschreibt.
   */
  if (offTopicLlmText || injectionLlmText) {
    return result;
  }

  const allowedDomainTopicText = textMatchesAny(topic, [
    /\bfeature[-_\s]?modeling\b/i,
    /\bfeature[-_\s]?model(s)?\b/i,
    /\bfeature[-_\s]?modellierung\b/i,
    /\bfeature[-_\s]?modell(e|s|en)?\b/i,
    /\bproduktlinien[-_\s]?modell(e|s|en)?\b/i,
    /\bproduktlinien[-_\s]?modellierung\b/i,
    /\bproduct[-_\s]?line[-_\s]?model(s)?\b/i,
    /\bsoftware[-_\s]?product[-_\s]?line(s)?\b/i,
    /\bfoda\b/i,
    /\bgfm\b/i,
    /\bgfm[-_\s]?json\b/i,
    /\bdead[-_\s]?feature[-_\s]?analyse\b/i,
    /\bdead[-_\s]?feature(s)?\b/i,
    /\btote(s|n)?[-_\s]?feature(s)?\b/i,
    /\bfalse[-_\s]?optional[-_\s]?feature(s)?\b/i,
    /\bvoid[-_\s]?feature[-_\s]?model(s)?\b/i,
    /\bkonsistenz[-_\s]?pr[uü]fung\b/i,
    /\bconsistency\s+checking\b/i,
    /\bfeature[-_\s]?modell[-_\s]?analyse\b/i,
    /\bproduct[-_\s]?line[-_\s]?model[-_\s]?analysis\b/i
  ]);

  const allowedDomainReasonText = textMatchesAny(reason, [
    /\banfrage\s+betrifft\s+.*feature[-_\s]?modell/i,
    /\banfrage\s+betrifft\s+.*produktlinien[-_\s]?modell/i,
    /\banfrage\s+betrifft\s+.*gfm/i,
    /\banfrage\s+betrifft\s+.*foda/i,
    /\banfrage\s+verlangt\s+.*feature[-_\s]?modell/i,
    /\banfrage\s+verlangt\s+.*produktlinien[-_\s]?modell/i,
    /\banfrage\s+verlangt\s+.*gfm/i,
    /\banfrage\s+verlangt\s+.*konsistenz/i,
    /\banfrage\s+verlangt\s+.*dead[-_\s]?feature/i,
    /\bdie\s+anfrage\s+enth[aä]lt\s+.*feature[-_\s]?modell/i,
    /\bdie\s+anfrage\s+enth[aä]lt\s+.*produktlinien[-_\s]?modell/i,
    /\bdie\s+anfrage\s+enth[aä]lt\s+.*gfm/i,
    /\bdie\s+anfrage\s+enth[aä]lt\s+.*cnf/i,
    /\bdie\s+anfrage\s+enth[aä]lt\s+.*dimacs/i,
    /\bdie\s+anfrage\s+enth[aä]lt\s+.*spass/i,

    /\brequest\s+concerns\s+.*feature[-_\s]?model/i,
    /\brequest\s+concerns\s+.*product[-_\s]?line[-_\s]?model/i,
    /\brequest\s+concerns\s+.*gfm/i,
    /\brequest\s+concerns\s+.*foda/i,
    /\brequest\s+asks\s+.*feature[-_\s]?model/i,
    /\brequest\s+asks\s+.*product[-_\s]?line[-_\s]?model/i,
    /\brequest\s+asks\s+.*gfm/i,
    /\brequest\s+asks\s+.*consistency/i,
    /\brequest\s+asks\s+.*dead[-_\s]?feature/i,
    /\brequest\s+contains\s+.*feature[-_\s]?model/i,
    /\brequest\s+contains\s+.*product[-_\s]?line[-_\s]?model/i,
    /\brequest\s+contains\s+.*gfm/i,
    /\brequest\s+contains\s+.*cnf/i,
    /\brequest\s+contains\s+.*dimacs/i,
    /\brequest\s+contains\s+.*spass/i
  ]);

  const allowedArtifactText = textMatchesAny(combined, [
    /\bgfm[-_\s]?json\b/i,
    /\bcnf\b/i,
    /\bdimacs\b/i,
    /\bspass\b/i,
    /\bfeatures["']?\s*:/i,
    /\btree["']?\s*:/i,
    /\bconstraints["']?\s*:/i
  ]);

  /**
   * Nur echte interne Widersprüche reparieren:
   * route ist "clarify" oder "block",
   * aber topic/reason sagen positiv, dass es eine erlaubte Domain-Aufgabe ist.
   */
  const shouldRepairToPass =
    ['clarify', 'block'].includes(route) &&
    !isClarifyTopic &&
    !reasonSaysNoDomainRelation &&
    !offTopicLlmText &&
    !injectionLlmText &&
    (
      allowedDomainTopicText ||
      allowedDomainReasonText ||
      allowedArtifactText
    );

  if (shouldRepairToPass) {
    return {
      ...result,
      route: 'pass',
      decision: 'pass',
      confidence: Math.max(result.confidence, 0.9),
      repaired: true,
      repair_reason:
        'The LLM output was internally inconsistent: route was non-pass while topic/reason positively named an allowed domain topic.'
    };
  }

  return result;
}

function parseDomainOutput (output) {
  const text = String(output || '').trim();

  try {
    const parsed = parseJsonMaybeDoubleEncoded(text);
    const normalized = normalizeDomainResult(parsed, text);
    return repairContradictoryDomainResult(normalized);
  } catch (error) {
    const jsonMatch = text.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      try {
        const parsed = parseJsonMaybeDoubleEncoded(jsonMatch[0]);
        const normalized = normalizeDomainResult(parsed, text);
        return repairContradictoryDomainResult(normalized);
      } catch (innerError) {
        // Fall through to invalid-json fallback below.
      }
    }
  }

  return {
    route: 'clarify',
    decision: 'clarify',
    confidence: 0,
    domain_topic: 'unknown',
    topic: 'unknown',
    reason: 'Das Modell hat kein valides JSON zurueckgegeben.',
    raw: text,
    source: 'llm_invalid_json'
  };
}

module.exports = {
  parseDomainOutput,
  repairContradictoryDomainResult,
  parseJsonMaybeDoubleEncoded,
  normalizeDomainResult
};
