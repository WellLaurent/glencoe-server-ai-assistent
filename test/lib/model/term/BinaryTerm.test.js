const { suite, test } = require('node:test');
const assert = require('node:assert');

const glencoe = require('../../../../src/lib/glencoe-lib');
const BinaryTerm = glencoe.BinaryTerm;
const Feature = glencoe.Feature;
const FeatureTerm = glencoe.FeatureTerm;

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
