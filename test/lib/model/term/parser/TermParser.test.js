const assert = require('assert');

const Common = require('../../../../src/Common');
const ExcludesTerm = require('../../../../src/model/term/ExcludesTerm');
const Feature = require('../../../../src/model/Feature');
const FeatureModel = require('../../../../src/model/FeatureModel');
const FeatureTerm = require('../../../../src/model/term/FeatureTerm');
const NotTerm = require('../../../../src/model/term/NotTerm');
const TermParser = require('../../../../src/model/term/parser/TermParser');
const XorTerm = require('../../../../src/model/term/XorTerm');

const root = new Feature('Truck', 'Truck');
root.addChild(new Feature('Engine', 'Engine'));
root.addChild(new Feature('Tires', 'Tires'));

const model = new FeatureModel(Common.generateUniqueID(), root.getName(), root);

const termParser = new TermParser(model);

suite('TermParser.test()', () => {
  const termParser = new TermParser();

  test('should return true on parsing success', () => {
    assert.strictEqual(termParser.test('"a"'), true);
  });

  test('should return false on parsing error', () => {
    assert.strictEqual(termParser.test('a'), false);
    assert.strictEqual(termParser.test(''), false);
  });

  test('should ignore whitespace', () => {
    assert.strictEqual(termParser.test('   "a"'), true);
    assert.strictEqual(termParser.test('"a"   '), true);
    assert.strictEqual(termParser.test('   "a"   '), true);

    assert.strictEqual(termParser.test(' not  \n (\r\n "a"\t)'), true);
  });
});

suite('TermParser.parse()', () => {
  const termParser = new TermParser();

  test('Feature', () => {
    assert.throws(() => termParser.parse('a'));

    assert.throws(() => termParser.parse("\"<img src='https://upload.wikimedia.org/wikipedia/commons/f/fb/718smiley.svg' alt='Smiley face' onload='alert('This might be vulnerable somehow');'>\""));

    assert.strictEqual(termParser.parse('"a"'), '"a"');
    assert.strictEqual(termParser.parse('"a b c"'), '"a b c"');
    assert.strictEqual(termParser.parse('"a-b-c-1-2-3-#-!"'), '"a-b-c-1-2-3-#-!"');

    // empty feature name
    assert.throws(() => termParser.parse('""'));

    // invalid chars
    assert.throws(() => termParser.parse('"""'));
  });

  test('not()', () => {
    assert.strictEqual(termParser.parse('not("a")'), 'not("a")');

    assert.throws(() => termParser.parse('not()'));
    assert.throws(() => termParser.parse('not("")'));
    assert.throws(() => termParser.parse('not("a","b")'));
    assert.throws(() => termParser.parse('not("a","b","c")'));
  });

  test('implies()', () => {
    assert.strictEqual(termParser.parse('implies("a","b")'), 'implies("a","b")');

    assert.throws(() => termParser.parse('implies()'));
    assert.throws(() => termParser.parse('implies("a")'));
    assert.throws(() => termParser.parse('implies("a","b","c")'));
  });

  test('equiv()', () => {
    assert.strictEqual(termParser.parse('equiv("a","b")'), 'equiv("a","b")');

    assert.throws(() => termParser.parse('equiv()'));
    assert.throws(() => termParser.parse('equiv("a")'));
    assert.throws(() => termParser.parse('equiv("a","b","c")'));
  });

  test('excludes()', () => {
    assert.strictEqual(termParser.parse('excludes("a","b")'), 'excludes("a","b")');

    assert.throws(() => termParser.parse('excludes()'));
    assert.throws(() => termParser.parse('excludes("a")'));
    assert.throws(() => termParser.parse('excludes("a","b","c")'));
  });

  test('and()', () => {
    assert.strictEqual(termParser.parse('and("a")'), 'and("a")');
    assert.strictEqual(termParser.parse('and("a","b")'), 'and("a","b")');
    assert.strictEqual(termParser.parse('and("a","b","c")'), 'and("a","b","c")');

    assert.throws(() => termParser.parse('and()'));
  });

  test('or()', () => {
    assert.strictEqual(termParser.parse('or("a")'), 'or("a")');
    assert.strictEqual(termParser.parse('or("a","b")'), 'or("a","b")');
    assert.strictEqual(termParser.parse('or("a","b","c")'), 'or("a","b","c")');

    assert.throws(() => termParser.parse('or()'));
  });

  test('xor()', () => {
    assert.strictEqual(termParser.parse('xor("a")'), 'xor("a")');
    assert.strictEqual(termParser.parse('xor("a","b")'), 'xor("a","b")');
    assert.strictEqual(termParser.parse('xor("a","b","c")'), 'xor("a","b","c")');

    assert.throws(() => termParser.parse('xor()'));
  });

  test('nested terms', () => {
    assert.strictEqual(termParser.parse('not(not("a"))'), 'not(not("a"))');
    assert.strictEqual(termParser.parse('not(implies("a","b"))'), 'not(implies("a","b"))');
    assert.strictEqual(termParser.parse('not(and("a","b","c"))'), 'not(and("a","b","c"))');

    assert.strictEqual(termParser.parse('equiv(not("a"),"b")'), 'equiv(not("a"),"b")');
    assert.strictEqual(termParser.parse('equiv(excludes("a","b"),"c")'), 'equiv(excludes("a","b"),"c")');
    assert.strictEqual(termParser.parse('equiv(or("a","b","c"),"d")'), 'equiv(or("a","b","c"),"d")');

    assert.strictEqual(termParser.parse('xor(not("a"),"b","c")'), 'xor(not("a"),"b","c")');
    assert.strictEqual(termParser.parse('xor(excludes("a","b"),"c","d")'), 'xor(excludes("a","b"),"c","d")');
    assert.strictEqual(termParser.parse('xor(and("a","b","c"),"d","e")'), 'xor(and("a","b","c"),"d","e")');

    assert.strictEqual(termParser.parse('not(implies("b",not("a")))'), 'not(implies("b",not("a")))');
  });
});

suite('TermParser.__checkFeatureTokens()', () => {
  test('should return not throw if query contains only valid feature identifiers', () => {
    assert.doesNotThrow(() => termParser.parse('and("Truck","Engine","Tires")'));
  });

  test('should throw if query contains an invalid feature identifier', () => {
    assert.throws(() => termParser.parse('and("Truck","Burger",Tires")'));
  });
});

suite('TermParser.build()', () => {
  test('Feature', () => {
    assert.strictEqual(termParser.build('"Truck"').toString(), '"Truck"');

    assert.throws(() => termParser.build('"a"'));
  });

  test('not()', () => {
    assert.strictEqual(termParser.build('not("Engine")').toString(), 'not("Engine")');
  });

  test('implies()', () => {
    assert.strictEqual(termParser.build('implies("Tires","Truck")').toString(), 'implies("Tires","Truck")');
  });

  test('equiv()', () => {
    assert.strictEqual(termParser.build('equiv("Engine","Tires")').toString(), 'equiv("Engine","Tires")');
  });

  test('excludes()', () => {
    const term = termParser.build('excludes("Truck","Engine")');
    assert.ok(term instanceof ExcludesTerm && term.getLeftOperand() instanceof FeatureTerm && term.getRightOperand() instanceof FeatureTerm);
  });

  test('and()', () => {
    assert.strictEqual(termParser.build('and("Truck","Engine","Tires")').toString(), 'and("Truck","Engine","Tires")');
  });

  test('or()', () => {
    assert.strictEqual(termParser.build('or("Truck","Engine","Tires")').toString(), 'or("Truck","Engine","Tires")');
  });

  test('xor()', () => {
    const term = termParser.build('xor("Truck","Engine","Tires")');
    assert.ok(term instanceof XorTerm && term.getOperands().every(operand => operand instanceof FeatureTerm));
  });

  test('nested terms', () => {
    assert.strictEqual(termParser.build('not(not("Truck"))').toString(), 'not(not("Truck"))');
    assert.strictEqual(termParser.build('not(implies("Truck","Engine"))').toString(), 'not(implies("Truck","Engine"))');
    assert.strictEqual(termParser.build('not(and("Truck","Engine","Tires"))').toString(), 'not(and("Truck","Engine","Tires"))');

    assert.strictEqual(termParser.build('equiv(not("Truck"),"Engine")').toString(), 'equiv(not("Truck"),"Engine")');
    assert.strictEqual(termParser.build('equiv(implies("Truck","Engine"),"Tires")').toString(), 'equiv(implies("Truck","Engine"),"Tires")');
    assert.strictEqual(termParser.build('equiv(or("Truck","Engine","Tires"),"Truck")').toString(), 'equiv(or("Truck","Engine","Tires"),"Truck")');

    assert.strictEqual(termParser.build('or(not("Truck"),"Engine","Tires")').toString(), 'or(not("Truck"),"Engine","Tires")');
    assert.strictEqual(termParser.build('or(implies("Truck","Engine"),"Tires","Truck")').toString(), 'or(implies("Truck","Engine"),"Tires","Truck")');
    assert.strictEqual(termParser.build('or(and("Truck","Engine","Tires"),"Truck","Tires")').toString(), 'or(and("Truck","Engine","Tires"),"Truck","Tires")');

    const term = termParser.build('not(excludes("Engine",not("Truck")))');
    assert.ok(term instanceof NotTerm && term.getOperand() instanceof ExcludesTerm && term.getOperand().getLeftOperand() instanceof FeatureTerm && term.getOperand().getRightOperand() instanceof NotTerm && term.getOperand().getRightOperand().getOperand() instanceof FeatureTerm);
  });
});
