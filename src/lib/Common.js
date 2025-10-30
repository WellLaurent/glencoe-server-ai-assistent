const BigNumber = require('bignumber.js');
const XXH = require('xxhashjs');

// Number

exports.isInteger = function (value) {
  return Number.isInteger(value) || (BigNumber.isBigNumber(value) && value.isInteger());
};

exports.isNaturalNumber = function (value) {
  return (Number.isInteger(value) && value >= 0) || (BigNumber.isBigNumber(value) && value.isInteger() && value.isGreaterThanOrEqualTo(new BigNumber(0)));
};

exports.isPositiveInteger = function (value) {
  return (Number.isInteger(value) && value > 0) || (BigNumber.isBigNumber(value) && value.isInteger() && value.isGreaterThan(new BigNumber(0)));
};

exports.formatBigInteger = function (value) {
  if (!BigNumber.isBigNumber(value)) {
    value = new BigNumber(value);
  }

  return value.e < 48 ? value.toFixed() : value.toExponential(16);
};

exports.degToRad = function (angle) {
  return angle * Math.PI / 180;
};

// String

exports.truncateTextToLength = function (text, length, omitInfix = false) {
  const ELLIPSIS = '…';

  let result = text;
  if (text.length > length) {
    if (omitInfix) {
      const fragmentLength = (length - ELLIPSIS.length) / 2;
      result = text.substring(0, Math.floor(fragmentLength)) + ELLIPSIS + text.substring(text.length - Math.ceil(fragmentLength));
    } else {
      result = text.substring(0, length - (ELLIPSIS.length)) + ELLIPSIS;
    }
  }
  return result;
};

exports.ensureFirstCharIsUpperCase = function (str) {
  if (str.length > 0) {
    return str.charAt(0).toUpperCase() + str.substring(1);
  } else {
    return str;
  }
};

exports.removeLineBreaks = function (str) {
  return str.trim().replaceAll(/[\n\r]/g, '');
};

exports.reverse = function (str) {
  let result = '';
  for (let i = str.length - 1; i >= 0; i--) {
    result += str[i];
  }
  return result;
};

exports.escape = function (text) {
  return text.replaceAll('<', '&lt;').replaceAll('>', '&gt;');
};

exports.getFileExtension = function (file) {
  const SEPARATOR = '.';
  return file?.includes(SEPARATOR) ? file.substring(file.lastIndexOf(SEPARATOR) + 1).toUpperCase() : '';
};

exports.generateUniqueID = require('@paralleldrive/cuid2').createId;

const HASH_SEED = 0xCAFEBABE;

exports.hash = function (value, doubleWidth = false) {
  return (doubleWidth ? XXH.h64(value, HASH_SEED) : XXH.h32(value, HASH_SEED)).toString(16);
};

// Object

exports.mapToObject = function (map, keyMapFunction = null) {
  if (keyMapFunction !== null && typeof keyMapFunction !== 'function') {
    throw new TypeError("Argument 'keyMapFunction' must be of type 'Function'");
  }

  const result = {};
  map.forEach((value, key) => { result[keyMapFunction === null ? key : keyMapFunction(key)] = value; });
  return result;
};

exports.objectToMap = function (obj, keyMapFunction = null) {
  if (keyMapFunction !== null && typeof keyMapFunction !== 'function') {
    throw new TypeError("Argument 'keyMapFunction' must be of type 'Function'");
  }

  const result = new Map();
  const hasOwnProperty = Object.prototype.hasOwnProperty.bind(obj);

  for (const key in obj) {
    if (hasOwnProperty(key)) {
      result.set(keyMapFunction === null ? key : keyMapFunction(key), obj[key]);
    }
  }

  return result;
};

exports.pick = function (obj, ...properties) {
  return properties.reduce((result, property) => {
    result[property] = obj[property];
    return result;
  }, {});
};

exports.cloneJSON = function (json, propertiesToAdd = {}) {
  const clone = structuredClone(json);

  return Object.assign(clone, propertiesToAdd);
};

// Array

exports.createEnumerationArray = function (length) {
  const result = [];
  for (let i = 0; i < length; i++) {
    result.push(i);
  }
  return result;
};

exports.createSubSets = function (array, minimalSize = 0, maximalSize = array.length) {
  return exports.createPowerSet(array).filter(subSet => subSet.length >= minimalSize && subSet.length <= maximalSize);
};

exports.createPowerSet = function (array) {
  const result = [[]];
  for (let setIndex = 0, length = array.length; setIndex < length; setIndex++) {
    for (let powerSetIndex = 0, powerSetLength = result.length; powerSetIndex < powerSetLength; powerSetIndex++) {
      result.push(result[powerSetIndex].concat(array[setIndex]));
    }
  }
  return result;
};

exports.createDifference = function (array, elementsToFilter) {
  return array.filter(element => !elementsToFilter.includes(element));
};

exports.createChunkedArray = function (array, chunkSize) {
  let chunkIndex = -1;
  return array.reduce((result, item, itemIndex) => {
    if (itemIndex % chunkSize === 0) {
      chunkIndex++;
    }
    result[chunkIndex] = [...(result[chunkIndex] || []), item];
    return result;
  }, []);
};

// Function

// Returns a function, that, as long as it continues to be invoked, will
// not execute the function 'fn'. The function 'fn' will be executed
// after the function stops being invoked for 'wait' milliseconds.
exports.debounce = function (fn, wait = 2000) {
  let timeout;

  return () => {
    const args = arguments;

    clearTimeout(timeout);

    timeout = setTimeout(() => {
      timeout = null;
      fn.apply(this, args);
    }, wait);
  };
};
