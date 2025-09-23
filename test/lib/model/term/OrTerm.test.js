const { suite, test } = require('node:test');
const assert = require('node:assert');

const glencoe = require('../../../../src/lib/glencoe-lib');
const Feature = glencoe.Feature;
const FeatureTerm = glencoe.FeatureTerm;
const NotTerm = glencoe.NotTerm;
const OrTerm = glencoe.OrTerm;

const termA = new FeatureTerm(new Feature('A', 'A'));
const termB = new FeatureTerm(new Feature('B', 'B'));
const termC = new FeatureTerm(new Feature('C', 'C'));

suite('new OrTerm()', () => {
  test('should throw with no operand', () => {
    assert.throws(() => new OrTerm());
  });
});

suite('OrTerm.toSPASS()', () => {
  test('should return a formula with only one atomic term', () => {
    assert.strictEqual(new OrTerm([termA]).toSPASS(), '"A"');
  });

  test('should return a formula with one or term (with one atomic term and one not term)', () => {
    assert.strictEqual(new OrTerm([termA, new NotTerm(termB)]).toSPASS(), 'or("A",not("B"))');
  });

  test('should return a formula with one or term (with one not term and one atomic term)', () => {
    assert.strictEqual(new OrTerm([new NotTerm(termA), termB]).toSPASS(), 'or(not("A"),"B")');
  });

  test('should return a formula with one or term (with two not terms)', () => {
    assert.strictEqual(new OrTerm([new NotTerm(termA), new NotTerm(termB)]).toSPASS(), 'or(not("A"),not("B"))');
  });

  test('should return a formula with one or term (with three atomic terms)', () => {
    assert.strictEqual(new OrTerm([termA, termB, termC]).toSPASS(), 'or("A","B","C")');
  });

  test('should return a formula with one or term (with two not terms and one atomic term)', () => {
    assert.strictEqual(new OrTerm([new NotTerm(termA), new NotTerm(termB), termC]).toSPASS(), 'or(not("A"),not("B"),"C")');
  });

  test('should return a formula with one or term (with two atomic terms and one not term)', () => {
    assert.strictEqual(new OrTerm([termA, new NotTerm(termB), termC]).toSPASS(), 'or("A",not("B"),"C")');
  });
});

suite('OrTerm.isLiteral()', () => {
  test('should return false', () => {
    assert.ok(!(new OrTerm([termA, termB]).isLiteral()));
  });
});

suite('OrTerm.isClause()', () => {
  test('should return true for positive literal operands', () => {
    assert.ok(new OrTerm([termA, termB]).isClause());
  });

  test('should return true for negative literal operands', () => {
    assert.ok(new OrTerm([new NotTerm(termA), new NotTerm(termB)]).isClause());
  });

  test('should return true for mixed literal operands', () => {
    assert.ok(new OrTerm([termA, new NotTerm(termB)]).isClause());
  });
});

suite('OrTerm.isConjunctionOfLiteralsAndClauses()', () => {
  test('should return false', () => {
    assert.ok(!(new OrTerm([termA, termB, termC]).isConjunctionOfLiteralsAndClauses()));
  });
});
