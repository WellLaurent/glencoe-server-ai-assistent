const { suite, test } = require('node:test');
const assert = require('node:assert');

const BigNumber = require('bignumber.js');

const Common = require('../../src/lib/Common');

suite('Common.isInteger()', () => {
  test('should return false if argument is null', () => {
    assert.strictEqual(Common.isInteger(null), false);
  });

  test('should return false if argument is undefined', () => {
    assert.strictEqual(Common.isInteger(undefined), false);
  });

  test('should return false if argument is not of type number', () => {
    assert.strictEqual(Common.isInteger('SomeString'), false);
  });

  test('should return false if argument is not a integer', () => {
    assert.strictEqual(Common.isInteger(1.5), false);
  });

  test('should return true if argument is a negative integer', () => {
    assert.strictEqual(Common.isInteger(-1), true);
  });

  test('should return true if argument is a negative big integer', () => {
    assert.strictEqual(Common.isInteger(new BigNumber(-1)), true);
  });

  test('should return true if argument is a positive integer', () => {
    assert.strictEqual(Common.isInteger(1), true);
  });

  test('should return true if argument is a positive big integer', () => {
    assert.strictEqual(Common.isInteger(new BigNumber(1)), true);
  });

  test('should return true if argument is a positive real big integer', () => {
    assert.strictEqual(Common.isInteger(new BigNumber(Number.MAX_SAFE_INTEGER.toString() + '0')), true);
  });

  test('should return true if argument is 0', () => {
    assert.strictEqual(Common.isInteger(0), true);
  });
  test('should return true if argument is a big integer 0', () => {
    assert.strictEqual(Common.isInteger(new BigNumber(0)), true);
  });

  test('should return true if argument is a MIN_SAFE_INTEGER', () => {
    assert.strictEqual(Common.isInteger(Number.MIN_SAFE_INTEGER), true);
  });

  test('should return true if argument is a MAX_SAFE_INTEGER', () => {
    assert.strictEqual(Common.isInteger(Number.MAX_SAFE_INTEGER), true);
  });

  test('should return false if argument is a non-integer big number', () => {
    assert.strictEqual(Common.isInteger(new BigNumber(123.456)), false);
  });
});

suite('Common.isNaturalNumber()', () => {
  test('should return false if argument is null', () => {
    assert.strictEqual(Common.isNaturalNumber(null), false);
  });

  test('should return false if argument is undefined', () => {
    assert.strictEqual(Common.isNaturalNumber(undefined), false);
  });

  test('should return false if argument is not of type number', () => {
    assert.strictEqual(Common.isNaturalNumber('SomeString'), false);
  });

  test('should return false if argument is not a integer', () => {
    assert.strictEqual(Common.isNaturalNumber(1.5), false);
  });

  test('should return false if argument is a negative integer', () => {
    assert.strictEqual(Common.isNaturalNumber(-1), false);
  });

  test('should return false if argument is a negative big integer', () => {
    assert.strictEqual(Common.isNaturalNumber(new BigNumber(-1)), false);
  });

  test('should return true if argument is a positive integer', () => {
    assert.strictEqual(Common.isNaturalNumber(1), true);
  });

  test('should return true if argument is a positive big integer', () => {
    assert.strictEqual(Common.isNaturalNumber(new BigNumber(1)), true);
  });

  test('should return true if argument is a positive real big integer', () => {
    assert.strictEqual(Common.isNaturalNumber(new BigNumber(Number.MAX_SAFE_INTEGER.toString() + '0')), true);
  });

  test('should return true if argument is 0', () => {
    assert.strictEqual(Common.isNaturalNumber(0), true);
  });
  test('should return true if argument is a big integer 0', () => {
    assert.strictEqual(Common.isNaturalNumber(new BigNumber(0)), true);
  });

  test('should return false if argument is a MIN_SAFE_INTEGER', () => {
    assert.strictEqual(Common.isNaturalNumber(Number.MIN_SAFE_INTEGER), false);
  });

  test('should return true if argument is a MAX_SAFE_INTEGER', () => {
    assert.strictEqual(Common.isNaturalNumber(Number.MAX_SAFE_INTEGER), true);
  });

  test('should return false if argument is a non-integer big number', () => {
    assert.strictEqual(Common.isNaturalNumber(new BigNumber(123.456)), false);
  });
});

suite('Common.isPositiveInteger()', () => {
  test('should return false if argument is null', () => {
    assert.strictEqual(Common.isPositiveInteger(null), false);
  });

  test('should return false if argument is undefined', () => {
    assert.strictEqual(Common.isPositiveInteger(undefined), false);
  });

  test('should return false if argument is not of type number', () => {
    assert.strictEqual(Common.isPositiveInteger('SomeString'), false);
  });

  test('should return false if argument is not a integer', () => {
    assert.strictEqual(Common.isPositiveInteger(1.5), false);
  });

  test('should return false if argument is a negative integer', () => {
    assert.strictEqual(Common.isPositiveInteger(-1), false);
  });

  test('should return false if argument is a negative big integer', () => {
    assert.strictEqual(Common.isPositiveInteger(new BigNumber(-1)), false);
  });

  test('should return true if argument is a positive integer', () => {
    assert.strictEqual(Common.isPositiveInteger(1), true);
  });

  test('should return true if argument is a positive big integer', () => {
    assert.strictEqual(Common.isPositiveInteger(new BigNumber(1)), true);
  });

  test('should return true if argument is a positive real big integer', () => {
    assert.strictEqual(Common.isPositiveInteger(new BigNumber(Number.MAX_SAFE_INTEGER.toString() + '0')), true);
  });

  test('should return false if argument is 0', () => {
    assert.strictEqual(Common.isPositiveInteger(0), false);
  });

  test('should return false if argument is a big integer 0', () => {
    assert.strictEqual(Common.isPositiveInteger(new BigNumber(0)), false);
  });

  test('should return false if argument is a MIN_SAFE_INTEGER', () => {
    assert.strictEqual(Common.isPositiveInteger(Number.MIN_SAFE_INTEGER), false);
  });

  test('should return true if argument is a MAX_SAFE_INTEGER', () => {
    assert.strictEqual(Common.isPositiveInteger(Number.MAX_SAFE_INTEGER), true);
  });

  test('should return false if argument is a non-integer big number', () => {
    assert.strictEqual(Common.isPositiveInteger(new BigNumber(123.456)), false);
  });
});

suite('Common.degToRad()', () => {
  test('should return correct rad value for 0°', () => {
    assert.strictEqual(Common.degToRad(0), 0);
  });

  test('should return correct rad value for 60°', () => {
    assert.strictEqual(Common.degToRad(60), Math.PI / 3);
  });

  test('should return correct rad value for 180°', () => {
    assert.strictEqual(Common.degToRad(180), Math.PI);
  });

  test('should return correct rad value for 360°', () => {
    assert.strictEqual(Common.degToRad(360), 2 * Math.PI);
  });

  test('should return correct rad value for 420°', () => {
    assert.strictEqual(Common.degToRad(420), 7 / 3 * Math.PI);
  });
});

suite('Common.truncateTextToLength()', () => {
  const LENGTH = 10;

  test('should return empty string for empty string', () => {
    assert.strictEqual(Common.truncateTextToLength('', LENGTH), '');
    assert.strictEqual(Common.truncateTextToLength('', LENGTH, true), '');
  });

  test('should return same string for smaller string', () => {
    assert.strictEqual(Common.truncateTextToLength('abcd', LENGTH), 'abcd');
    assert.strictEqual(Common.truncateTextToLength('abcd', LENGTH, true), 'abcd');
  });

  test('should return text with truncated length for larger string', () => {
    assert.strictEqual(Common.truncateTextToLength('abcdefghijklmnopqrstuvwxyz', LENGTH).length, LENGTH);

    assert.strictEqual(Common.truncateTextToLength('12345678', 4, true).length, 4);
    assert.strictEqual(Common.truncateTextToLength('123456789', 4, true).length, 4);
    assert.strictEqual(Common.truncateTextToLength('12345678', 5, true).length, 5);
    assert.strictEqual(Common.truncateTextToLength('123456789', 5, true).length, 5);
  });

  test('should return truncated text for larger string', () => {
    assert.strictEqual(Common.truncateTextToLength('abcdefghijklmnopqrstuvwxyz', LENGTH), 'abcdefghi…');

    assert.strictEqual(Common.truncateTextToLength('12345678', 4, true), '1…78');
    assert.strictEqual(Common.truncateTextToLength('123456789', 4, true), '1…89');
    assert.strictEqual(Common.truncateTextToLength('12345678', 5, true), '12…78');
    assert.strictEqual(Common.truncateTextToLength('123456789', 5, true), '12…89');
  });
});

suite('Common.reverse()', () => {
  test('should return empty string for empty string', () => {
    assert.strictEqual(Common.reverse(''), '');
  });

  test('should return reversed string', () => {
    assert.strictEqual(Common.reverse('abcd'), 'dcba');
  });
});

suite('Common.getFileExtension()', () => {
  test('should return empty extension for empty string', () => {
    assert.strictEqual(Common.getFileExtension(''), '');
  });

  test('should return empty extension for file name without a dot', () => {
    assert.strictEqual(Common.getFileExtension('README'), '');
  });

  test('should return correct extension for file name with one dot', () => {
    assert.strictEqual(Common.getFileExtension('README.md'), 'MD');
  });

  test('should return correct extension for file name with multiple dots', () => {
    assert.strictEqual(Common.getFileExtension('README.md.bak'), 'BAK');
  });
});

suite('Common.mapToObject()', () => {
  test('should return empty object for empty map', () => {
    assert.deepStrictEqual(Common.mapToObject(new Map()), {});
  });

  test('should return correct object for map', () => {
    assert.deepStrictEqual(Common.mapToObject(new Map([['k1', 'v1'], ['k2', 'v2']])), { k1: 'v1', k2: 'v2' });
  });
});

suite('Common.cloneJSON()', () => {
  test('should return empty object for empty object', () => {
    assert.deepStrictEqual(Common.cloneJSON({}), {});
  });

  test('should return correct object for non-empty object', () => {
    assert.deepStrictEqual(Common.cloneJSON({ k1: 'v1', k2: 'v2' }), { k1: 'v1', k2: 'v2' });
  });

  test('should return correct object for non-empty object with properties to add', () => {
    assert.deepStrictEqual(Common.cloneJSON({ k1: 'v1', k2: 'v2' }, { k3: 'v3' }), { k1: 'v1', k2: 'v2', k3: 'v3' });
  });

  test('should not reflect changes on source object', () => {
    const source = { k1: 'v1', k2: 'v2' };
    const propertiesToAdd = { k3: 'v3' };
    const clone = Common.cloneJSON(source, propertiesToAdd);

    delete source.k1;
    delete propertiesToAdd.k3;

    assert.deepStrictEqual(clone, { k1: 'v1', k2: 'v2', k3: 'v3' });
  });
});
