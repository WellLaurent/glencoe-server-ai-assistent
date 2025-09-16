const assert = require('assert');

const Feature = require('../../../src/model/Feature');
const FeatureTerm = require('../../../src/model/term/FeatureTerm');
const BinaryTerm = require('../../../src/model/term/BinaryTerm');

const termA = new FeatureTerm(new Feature('A', 'A'));
const termB = new FeatureTerm(new Feature('B', 'B'));

const binaryTerm = new BinaryTerm(termA, termB);

suite('BinaryTerm.getLeftOperand()', () => {
  test('should return the left operand of binary term', () => {
    assert.strictEqual(binaryTerm.getLeftOperand(), termA);
  });
});

suite('BinaryTerm.getRightOperand()', () => {
  test('should return the right operand of binary term', () => {
    assert.strictEqual(binaryTerm.getRightOperand(), termB);
  });
});
