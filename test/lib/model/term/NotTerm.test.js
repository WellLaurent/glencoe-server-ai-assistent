const { suite, test } = require('node:test');
const assert = require('node:assert');

const glencoe = require('../../../../src/lib/glencoe-lib');
const ExcludesTerm = glencoe.ExcludesTerm;
const Feature = glencoe.Feature;
const FeatureTerm = glencoe.FeatureTerm;
const NotTerm = glencoe.NotTerm;

const featureTermA = new FeatureTerm(new Feature('A', 'A'));
const featureTermB = new FeatureTerm(new Feature('B', 'B'));

const termA = new NotTerm(featureTermA);
const termB = new NotTerm(featureTermB);

suite('new NotTerm()', () => {
  test('should throw with no operand', () => {
    assert.throws(() => new NotTerm());
  });
});

suite('NotTerm.toSPASS()', () => {
  test('should return a formula with a negated feature', () => {
    assert.strictEqual(termA.toSPASS(), 'not("A")');
  });

  test('should return a formula with a negated feature', () => {
    assert.strictEqual(termB.toSPASS(), 'not("B")');
  });

  test('should eliminate double negations', () => {
    assert.strictEqual(new NotTerm(new NotTerm(featureTermA)).toSPASS(), '"A"');
    assert.strictEqual(new NotTerm(new NotTerm(new NotTerm(new NotTerm(featureTermA)))).toSPASS(), '"A"');

    assert.strictEqual(new NotTerm(new NotTerm(new NotTerm(featureTermA))).toSPASS(), 'not("A")');
    assert.strictEqual(new NotTerm(new NotTerm(new NotTerm(new NotTerm(new NotTerm(featureTermA))))).toSPASS(), 'not("A")');

    assert.strictEqual(new NotTerm(new ExcludesTerm(featureTermA, featureTermB)).toSPASS(), 'and("A","B")');
  });
});

suite('FeatureTerm.isLiteral()', () => {
  test('should return true for negative literals', () => {
    assert.ok(termA.isLiteral());
  });
});
