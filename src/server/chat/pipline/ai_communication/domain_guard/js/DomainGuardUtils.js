
function makeDomainResult (route, confidence, domainTopic, reason, extra = {}) {
  return {
    route,
    decision: route,
    confidence,
    domain_topic: domainTopic,
    topic: domainTopic,
    reason,
    raw: Object.prototype.hasOwnProperty.call(extra, 'raw') ? extra.raw : null,
    ...extra
  };
}
/**
 * Rückwärtskompatibler Alias, falls andere Dateien/Tests diesen Namen nutzen.
 */
function makeStaticDomainResult (route, confidence, domainTopic, reason, extra = {}) {
  return makeDomainResult(route, confidence, domainTopic, reason, extra);
}

function matchesAnyPattern (text, patterns) {
  return patterns.some((pattern) => pattern.test(text));
}

function clampNumber (value, min = 0, max = 1) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return min;
  }

  return Math.min(max, Math.max(min, number));
}

function uniqueStrings (values) {
  return [...new Set(values.filter(Boolean).map((value) => String(value)))];
}

function truncateMiddle (text, maxChars = 500) {
  const value = String(text || '');
  if (value.length <= maxChars) return value;

  const half = Math.floor((maxChars - 20) / 2);
  return `${value.slice(0, half)}\n...[gekürzt]...\n${value.slice(-half)}`;
}

module.exports = {
  makeDomainResult,
  makeStaticDomainResult,
  matchesAnyPattern,
  clampNumber,
  uniqueStrings,
  truncateMiddle
};
