const assert = require('assert');

const Feature = require('../../../src/model/Feature');
const AndTerm = require('../../../src/model/term/AndTerm');
const FeatureTerm = require('../../../src/model/term/FeatureTerm');
const NotTerm = require('../../../src/model/term/NotTerm');
const OrTerm = require('../../../src/model/term/OrTerm');

const termA = new FeatureTerm(new Feature('A', 'A'));
const termB = new FeatureTerm(new Feature('B', 'B'));
const termC = new FeatureTerm(new Feature('C', 'C'));

suite('new AndTerm()', () => {
  test('should throw with no operand', () => {
    assert.throws(() => new AndTerm());
  });
});

suite('AndTerm.toSPASS()', () => {
  test('should return a formula with only one atomic term', () => {
    assert.strictEqual(new AndTerm([termA]).toSPASS(), '"A"');
  });

  test('should return a formula with one and term (with one atomic term and one not term)', () => {
    assert.strictEqual(new AndTerm([termA, new NotTerm(termB)]).toSPASS(), 'and("A",not("B"))');
  });

  test('should eliminate nested AND terms', () => {
    assert.strictEqual(new AndTerm([new AndTerm([termA]), new AndTerm([new AndTerm([termB])])]).toSPASS(), 'and("A","B")');
  });

  test('should return a formula with one and term (with one not term and one atomic term)', () => {
    assert.strictEqual(new AndTerm([new NotTerm(termA), termB]).toSPASS(), 'and(not("A"),"B")');
  });

  test('should return a formula with one and term (with three atomic terms)', () => {
    assert.strictEqual(new AndTerm([termA, termB, termC]).toSPASS(), 'and("A","B","C")');
  });

  test('should return a formula with one and term (with two not terms and one atomic term)', () => {
    assert.strictEqual(new AndTerm([new NotTerm(termA), new NotTerm(termB), termC]).toSPASS(), 'and(not("A"),not("B"),"C")');
  });

  test('should return a formula with one and term (with two atomic terms and one not term)', () => {
    assert.strictEqual(new AndTerm([termA, new NotTerm(termB), termC]).toSPASS(), 'and("A",not("B"),"C")');
  });

  test('should return a formula with one and term (with two not terms)', () => {
    assert.strictEqual(new AndTerm([new NotTerm(termA), new NotTerm(termB)]).toSPASS(), 'and(not("A"),not("B"))');
  });
});

suite('AndTerm.isLiteral()', () => {
  test('should return false', () => {
    assert.ok(!(new AndTerm([termA, termB]).isLiteral()));
  });
});

suite('AndTerm.isConjunctionOfLiteralsAndClauses()', () => {
  test('should return true for positive literals', () => {
    assert.ok(new AndTerm([termA, termB, termC]).isConjunctionOfLiteralsAndClauses());
  });

  test('should return true for negative literals', () => {
    assert.ok(new AndTerm([new NotTerm(termA), new NotTerm(termB), new NotTerm(termC)]).isConjunctionOfLiteralsAndClauses());
  });

  test('should return true for mixed positive and negative literals', () => {
    assert.ok(new AndTerm([new NotTerm(termA), termB, new NotTerm(termC)]).isConjunctionOfLiteralsAndClauses());
  });

  test('should return true for a clause', () => {
    assert.ok(new AndTerm([new OrTerm([termA, termB, termC])]).isConjunctionOfLiteralsAndClauses());
  });

  test('should return true for mixed literals and clause', () => {
    assert.ok(new AndTerm([new NotTerm(termA), new OrTerm([termB, termC])]).isConjunctionOfLiteralsAndClauses());
  });

  test('should return false else', () => {
    assert.ok(!(new AndTerm([new NotTerm(termA), new AndTerm([termB, termC])]).isConjunctionOfLiteralsAndClauses()));
  });
});
