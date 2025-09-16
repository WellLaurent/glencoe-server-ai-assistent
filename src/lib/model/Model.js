const Common = require('../Common');

const INVALID_IDENTIFIER_CHARS = ['"', '<', '>'];

class Model {
  constructor (id) {
    if (typeof id !== 'string') {
      throw new TypeError("ID must be of type 'string'");
    }

    if (id.length === 0) {
      throw new Error(typeof window === 'object' && typeof window.t === 'function' ? window.t('MustBeNonEmptyString_identifier', { identifier: 'ID' }) : 'ID must be a non-empty string');
    }

    if (this._containsInvalidCharacters(id)) {
      const chars = this._getInvalidCharacters().join(' ');
      throw new Error(typeof window === 'object' && typeof window.t === 'function' ? window.t('MayNotContainChars_identifier_chars', { identifier: 'ID', chars }) : `ID may not contain the following characters: ${chars}`);
    }

    this.id = id;
    this.pseudonym = Common.hash(id);
  }

  getId () {
    return this.id;
  }

  getPseudonym () {
    return this.pseudonym;
  }

  _containsInvalidCharacters (identifier) {
    return this._getInvalidCharacters().some(char => identifier.includes(char));
  }

  _getInvalidCharacters () {
    return INVALID_IDENTIFIER_CHARS;
  }

  _onModification (modification) { // eslint-disable-line no-unused-vars
    // intentionally left blank
  }

  clone () {
    throw new Error('Model.clone() is abstract');
  }

  toString () {
    return this.getId();
  }
}

Model.WHITESPACE_ONLY = /^\s+$/;

module.exports = Model;
