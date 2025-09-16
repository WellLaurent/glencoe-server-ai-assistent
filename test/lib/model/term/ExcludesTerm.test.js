const assert = require('assert');

const AndTerm = require('../../../src/model/term/AndTerm');
const ExcludesTerm = require('../../../src/model/term/ExcludesTerm');
const Feature = require('../../../src/model/Feature');
const FeatureTerm = require('../../../src/model/term/FeatureTerm');

const termA = new FeatureTerm(new Feature('A', 'A'));
const termB = new FeatureTerm(new Feature('B', 'B'));
const termC = new FeatureTerm(new Feature('C', 'C'));

suite('new ExcludesTerm()', () => {
  test('should throw with no or only one operand', () => {
    assert.throws(() => new ExcludesTerm());
    assert.throws(() => new ExcludesTerm(termA));
    assert.throws(() => new ExcludesTerm(null, termA));
  });
});

suite('ExcludesTerm.toSPASS()', () => {
  test('should eliminate simple exclusion', () => {
    assert.strictEqual(new ExcludesTerm(termA, termB).toSPASS(), 'not(and("A","B"))');
  });

  test('should eliminate exclusion and inner AND terms with only one operand', () => {
    assert.strictEqual(new ExcludesTerm(new AndTerm([termA]), new AndTerm([termB])).toSPASS(), 'not(and("A","B"))');
  });

  test('should eliminate nested exclusion', () => {
    assert.strictEqual(new ExcludesTerm(termA, new ExcludesTerm(termB, termC)).toSPASS(), 'not(and("A",not(and("B","C"))))');
  });
});

suite('ExcludesTerm.toString()', () => {
  test('should NOT eliminate simple exclusion', () => {
    assert.strictEqual(new ExcludesTerm(termA, termB).toString(), 'excludes("A","B")');
  });

  test('should NOT eliminate nested exclusion', () => {
    assert.strictEqual(new ExcludesTerm(termA, new ExcludesTerm(termB, termC)).toString(), 'excludes("A",excludes("B","C"))');
  });
});
