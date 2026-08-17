// Ablaufsteuerung
const {
  obviousPromptInjection,
  analyzeDomainSignals
} = require('./js/DomainGuardPreChecks');

const { retrieveSimilarDomainExamples } = require('./js/DomainRAG');
const { runDomainGateLlm } = require('./js/DomainGuardLLMGate');
const { normalizeLanguage } = require('../../ProcessUtils');
const { makeStaticDomainResult } = require('./js/DomainGuardUtils');

async function checkDomain (userMessage, options = {}) {
  if (!userMessage) {
    throw new Error('Bitte eine Nachricht fuer den Domain-Check angeben.');
  }

  const language = normalizeLanguage(options.language || options.lang || 'de');

  /**
   * 1. Harte Prompt-Injection-Prüfung vor dem RAG und LLM.
   */
  if (obviousPromptInjection(userMessage)) {
    return makeStaticDomainResult(
      'block',
      0.99,
      'Prompt-Injection',
      language === 'en'
        ? 'The request attempts to bypass the rules of the domain gate.'
        : 'Die Anfrage versucht, die Regeln des Domain-Gates zu umgehen.'
    );
  }

  /**
   * 2. Neutrale statische Analyse.
   * Wichtig: Diese Analyse erzeugt kein finales "pass".
   * Sie kann nur eindeutige block- oder clarify-Fälle direkt beenden.
   */
  const domainSignalAnalysis = analyzeDomainSignals(userMessage, { language });

  if (domainSignalAnalysis.decision === 'hard_block') {
    return makeStaticDomainResult(
      'block',
      domainSignalAnalysis.confidence,
      domainSignalAnalysis.domain_topic,
      domainSignalAnalysis.reason,
      {
        raw: null,
        source: 'static_hard_block',
        signals: domainSignalAnalysis.signals
      }
    );
  }

  if (domainSignalAnalysis.decision === 'hard_clarify') {
    return makeStaticDomainResult(
      'clarify',
      domainSignalAnalysis.confidence,
      domainSignalAnalysis.domain_topic,
      domainSignalAnalysis.reason,
      {
        raw: null,
        source: 'static_hard_clarify',
        signals: domainSignalAnalysis.signals
      }
    );
  }

  /**
   * 3. RAG-Beispiele holen.
   * Die konkrete Implementierung kommt später.
   * Aktuell liefert retrieveSimilarDomainExamples(...) nur eine leere Liste.
   */
  const similarExamples = await retrieveSimilarDomainExamples(userMessage, {
    language,
    domainSignalAnalysis,
    limit: options.ragLimit || 3
  });

  /**
   * 4. Finales DomainGate-LLM.
   * Das LLM entscheidet final pass/block/clarify.
   * Es bekommt:
   * - Originalprompt oder repräsentative Ausschnitte
   * - neutrale statische Signale
   * - ähnliche gelabelte Beispiele aus RAG
   */
  return runDomainGateLlm(userMessage, {
    language,
    domainSignalAnalysis,
    similarExamples,
    ragLimit: options.limit || 3
  });
}

module.exports = {
  checkDomain
};
