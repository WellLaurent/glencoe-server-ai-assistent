const assert = require('assert');

const Feature = require('../../../src/model/Feature');
const AndTerm = require('../../../src/model/term/AndTerm');
const FeatureTerm = require('../../../src/model/term/FeatureTerm');
const EquivalentTerm = require('../../../src/model/term/EquivalentTerm');
const NotTerm = require('../../../src/model/term/NotTerm');
const OrTerm = require('../../../src/model/term/OrTerm');

const termA = new FeatureTerm(new Feature('A', 'A'));
const termB = new FeatureTerm(new Feature('B', 'B'));
const termC = new FeatureTerm(new Feature('C', 'C'));

suite('new EquivalentTerm()', () => {
  test('should throw with no or only one operand', () => {
    assert.throws(() => new EquivalentTerm());
    assert.throws(() => new EquivalentTerm(termA));
    assert.throws(() => new EquivalentTerm(null, termA));
  });
});

suite('EquivalentTerm.toSPASS()', () => {
  test('should return a formula with one equivalent term (with two atomic terms)', () => {
    assert.strictEqual(new EquivalentTerm(termA, termB).toSPASS(), 'equiv("A","B")');
  });

  test('should return a formula with one equivalent term (with one atomic term and one and term)', () => {
    assert.strictEqual(new EquivalentTerm(termA, new AndTerm([new NotTerm(termA), new NotTerm(termB), termC])).toSPASS(), 'equiv("A",and(not("A"),not("B"),"C"))');
  });

  test('should return a formula with one equivalent term (with one atomic term and one or term)', () => {
    assert.strictEqual(new EquivalentTerm(termA, new OrTerm([termA, termB, termC])).toSPASS(), 'equiv("A",or("A","B","C"))');
  });

  test('should return a formula with one equivalent term (with one and term and one atomic term)', () => {
    assert.strictEqual(new EquivalentTerm(new AndTerm([new NotTerm(termA), new NotTerm(termB), termC]), termA).toSPASS(), 'equiv(and(not("A"),not("B"),"C"),"A")');
  });

  test('should return a formula with one equivalent term (with one or term and one atomic term)', () => {
    assert.strictEqual(new EquivalentTerm(new OrTerm([termA, termB, termC]), termA).toSPASS(), 'equiv(or("A","B","C"),"A")');
  });
});
