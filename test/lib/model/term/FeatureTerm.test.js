const { suite, test } = require('node:test');
const assert = require('node:assert');

const glencoe = require('../../../../src/lib/glencoe-lib');
const Feature = glencoe.Feature;
const FeatureTerm = glencoe.FeatureTerm;

const termA = new FeatureTerm(new Feature('A', 'A'));

suite('FeatureTerm.toSPASS()', () => {
  test('should return a formula with only one feature', () => {
    assert.strictEqual(termA.toSPASS(), '"A"');
  });
});

suite('FeatureTerm.isLiteral()', () => {
  test('should return true for positive literal', () => {
    assert.ok(termA.isLiteral());
  });
});
