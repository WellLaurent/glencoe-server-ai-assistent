const assert = require('assert');

const Feature = require('../../../src/model/Feature');
const FeatureTerm = require('../../../src/model/term/FeatureTerm');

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
