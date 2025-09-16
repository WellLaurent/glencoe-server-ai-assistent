const assert = require('assert');

const Feature = require('../../../src/model/Feature');
const ExcludesTerm = require('../../../src/model/term/ExcludesTerm');
const FeatureTerm = require('../../../src/model/term/FeatureTerm');
const ImpliesTerm = require('../../../src/model/term/ImpliesTerm');
const XorTerm = require('../../../src/model/term/XorTerm');

const termA = new FeatureTerm(new Feature('A', 'A'));
const termB = new FeatureTerm(new Feature('B', 'B'));
const termC = new FeatureTerm(new Feature('C', 'C'));
const termD = new FeatureTerm(new Feature('D', 'D'));

suite('new XorTerm()', () => {
  test('should throw with no operand', () => {
    assert.throws(() => new XorTerm());
  });
});

suite('XorTerm.toSPASS()', () => {
  test('should eliminate XOR term with one operand', () => {
    assert.strictEqual(new XorTerm([termA]).toSPASS(), '"A"');
  });

  test('should eliminate XOR term with two operands (and eliminate inner AND terms)', () => {
    assert.strictEqual(new XorTerm([termA, termB]).toSPASS(), 'and(equiv("A",not("B")),equiv("B",not("A")))');
  });

  test('should eliminate XOR term with three operands', () => {
    assert.strictEqual(new XorTerm([termA, termB, termC]).toSPASS(), 'and(equiv("A",and(not("B"),not("C"))),equiv("B",and(not("A"),not("C"))),equiv("C",and(not("A"),not("B"))))');
  });

  test('should eliminate nexted XOR terms (and eliminate inner AND terms)', () => {
    const innerXorTerm = new XorTerm([new FeatureTerm(new Feature('E', 'E')), new FeatureTerm(new Feature('F', 'F'))]);
    const impliesTerm = new ImpliesTerm(new FeatureTerm(new Feature('D', 'D')), innerXorTerm);
    const outerXorTerm = new XorTerm([new FeatureTerm(new Feature('A', 'A')), new FeatureTerm(new Feature('B', 'B')), new FeatureTerm(new Feature('C', 'C')), impliesTerm]);

    assert.strictEqual(outerXorTerm.toSPASS(), 'and(equiv("A",and(not("B"),not("C"),not(implies("D",and(equiv("E",not("F")),equiv("F",not("E"))))))),equiv("B",and(not("A"),not("C"),not(implies("D",and(equiv("E",not("F")),equiv("F",not("E"))))))),equiv("C",and(not("A"),not("B"),not(implies("D",and(equiv("E",not("F")),equiv("F",not("E"))))))),equiv(implies("D",and(equiv("E",not("F")),equiv("F",not("E")))),and(not("A"),not("B"),not("C"))))');
  });

  test('should eliminate XOR term with one operand nested within another XOR term', () => {
    assert.strictEqual(new XorTerm([new XorTerm([termB])]).toSPASS(), '"B"');
  });

  test('should eliminate XOR term with one operand nested within another term', () => {
    assert.strictEqual(new ImpliesTerm(termA, new XorTerm([termB])).toSPASS(), 'implies("A","B")');
  });

  test('should eliminate mixed nested XOR and EXCLUDES terms', () => {
    assert.strictEqual(new XorTerm([termA, new ExcludesTerm(termB, termC)]).toSPASS(), 'and(equiv("A",and("B","C")),equiv(not(and("B","C")),not("A")))');
    assert.strictEqual(new ExcludesTerm(termA, new XorTerm([termB, termC])).toSPASS(), 'not(and("A",and(equiv("B",not("C")),equiv("C",not("B")))))');
    assert.strictEqual(new ExcludesTerm(termA, new XorTerm([termB, new ExcludesTerm(termC, termD)])).toSPASS(), 'not(and("A",and(equiv("B",and("C","D")),equiv(not(and("C","D")),not("B")))))');
  });
});

suite('XorTerm.toString()', () => {
  test('should NOT eliminate XOR term with one operand', () => {
    assert.strictEqual(new XorTerm([termA]).toString(), 'xor("A")');
  });

  test('should NOT eliminate XOR term with two operands (and eliminate inner AND terms)', () => {
    assert.strictEqual(new XorTerm([termA, termB]).toString(), 'xor("A","B")');
  });

  test('should NOT eliminate XOR term with three operands', () => {
    assert.strictEqual(new XorTerm([termA, termB, termC]).toString(), 'xor("A","B","C")');
  });

  test('should NOT eliminate nexted XOR terms', () => {
    const innerXorTerm = new XorTerm([new FeatureTerm(new Feature('E', 'E')), new FeatureTerm(new Feature('F', 'F'))]);
    const impliesTerm = new ImpliesTerm(new FeatureTerm(new Feature('D', 'D')), innerXorTerm);
    const outerXorTerm = new XorTerm([new FeatureTerm(new Feature('A', 'A')), new FeatureTerm(new Feature('B', 'B')), new FeatureTerm(new Feature('C', 'C')), impliesTerm]);

    assert.strictEqual(outerXorTerm.toString(), 'xor("A","B","C",implies("D",xor("E","F")))');
  });
});
