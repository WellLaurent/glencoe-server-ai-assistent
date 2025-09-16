const assert = require('assert');

const Feature = require('../../../src/model/Feature');
const AndTerm = require('../../../src/model/term/AndTerm');
const FeatureTerm = require('../../../src/model/term/FeatureTerm');
const ImpliesTerm = require('../../../src/model/term/ImpliesTerm');
const NotTerm = require('../../../src/model/term/NotTerm');
const OrTerm = require('../../../src/model/term/OrTerm');

const termA = new FeatureTerm(new Feature('A', 'A'));
const termB = new FeatureTerm(new Feature('B', 'B'));
const termC = new FeatureTerm(new Feature('C', 'C'));

suite('new ImpliesTerm()', () => {
  test('should throw with no or only one operand', () => {
    assert.throws(() => new ImpliesTerm());
    assert.throws(() => new ImpliesTerm(termA));
    assert.throws(() => new ImpliesTerm(null, termA));
  });
});

suite('ImpliesTerm.toSPASS()', () => {
  test('should return a formula with one implies term (with two atomic terms)', () => {
    assert.strictEqual(new ImpliesTerm(termA, termB).toSPASS(), 'implies("A","B")');
  });

  test('should return a formula with one implies term (with one atomic term and one and term)', () => {
    assert.strictEqual(new ImpliesTerm(termA, new AndTerm([new NotTerm(termA), new NotTerm(termB), termC])).toSPASS(), 'implies("A",and(not("A"),not("B"),"C"))');
  });

  test('should return a formula with one implies term (with one atomic term and one or term)', () => {
    assert.strictEqual(new ImpliesTerm(termA, new OrTerm([termA, termB, termC])).toSPASS(), 'implies("A",or("A","B","C"))');
  });

  test('should return a formula with one implies term (with one and term and one atomic term)', () => {
    assert.strictEqual(new ImpliesTerm(new AndTerm([new NotTerm(termA), new NotTerm(termB), termC]), termA).toSPASS(), 'implies(and(not("A"),not("B"),"C"),"A")');
  });

  test('should return a formula with one implies term (with one or term and one atomic term)', () => {
    assert.strictEqual(new ImpliesTerm(new OrTerm([termA, termB, termC]), termA).toSPASS(), 'implies(or("A","B","C"),"A")');
  });
});
