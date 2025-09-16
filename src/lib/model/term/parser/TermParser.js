const nearley = require('nearley');

const grammar = nearley.Grammar.fromCompiled(require('./grammar.js'));

const AndTerm = require('../AndTerm');
const EquivTerm = require('../EquivalentTerm');
const ExcludesTerm = require('../ExcludesTerm');
const FeatureTerm = require('../FeatureTerm');
const ImpliesTerm = require('../ImpliesTerm');
const NotTerm = require('../NotTerm');
const OrTerm = require('../OrTerm');
const XorTerm = require('../XorTerm');

class TermParser {
  constructor (model = null) {
    this.model = model;
  }

  test (formula) {
    try {
      this.parse(formula);
      return true;
    } catch (error) {
      return false;
    }
  }

  parse (formula) {
    let result = null;

    const parser = this._feed(formula);

    if (parser.results.length === 1) {
      result = parser.results[0];
    }

    return result;
  }

  build (formula) {
    let result = null;

    const parser = this._feed(formula);

    if (parser.results.length === 1) {
      result = this._processToken(this._getTokens(parser.lexer, ['Feature', 'UnaryTerm', 'BinaryTerm', 'NaryTerm', 'RParen']));
    }

    return result;
  }

  _feed (formula) {
    if (!formula) {
      throw new Error(typeof window === 'object' && typeof window.t === 'function' ? window.t('MustBeNonEmptyString_identifier', { identifier: window.t('Formula') }) : 'Formula must be a non-empty string');
    }

    const parser = new nearley.Parser(grammar);
    parser.feed(formula.trim());

    if (parser.results.length === 1 && this.model) {
      this._checkFeatureTokens(this._getTokens(parser.lexer, ['Feature']));
    }

    return parser;
  }

  _getTokens (lexer, filter = []) {
    lexer.reset(lexer.buffer);

    let tokens = Array.from(lexer);
    if (filter) {
      tokens = tokens.filter(token => filter.includes(token.type));
    }

    return tokens;
  }

  _checkFeatureTokens (tokens) {
    tokens.forEach(token => {
      if (!this._getFeature(token)) {
        throw new Error(typeof window === 'object' && typeof window.t === 'function' ? window.t('FeatureUnknown_identifier', { identifier: token }) : `Feature ${token} unknown`);
      }
    });
  }

  _processToken (tokens) {
    const currentToken = tokens.shift();

    if (currentToken.type === 'Feature') {
      return new FeatureTerm(this._getFeature(currentToken));
    }

    let term;
    const naryOperands = [];

    switch (currentToken.value) {
      case 'not':
        term = new NotTerm(this._processToken(tokens));
        break;
      case 'implies':
        term = new ImpliesTerm(this._processToken(tokens), this._processToken(tokens));
        break;
      case 'equiv':
        term = new EquivTerm(this._processToken(tokens), this._processToken(tokens));
        break;
      case 'excludes':
        term = new ExcludesTerm(this._processToken(tokens), this._processToken(tokens));
        break;
      case 'and':
        do {
          naryOperands.push(this._processToken(tokens));
        } while (tokens[0].type !== 'RParen');

        term = new AndTerm(naryOperands);
        break;
      case 'or':
        do {
          naryOperands.push(this._processToken(tokens));
        } while (tokens[0].type !== 'RParen');

        term = new OrTerm(naryOperands);
        break;
      case 'xor':
        do {
          naryOperands.push(this._processToken(tokens));
        } while (tokens[0].type !== 'RParen');

        term = new XorTerm(naryOperands);
        break;
      default:
        throw new Error(`Unknown term '${currentToken.value}'`);
    }

    tokens.shift(); // consume right parenthesis

    return term;
  }

  _getFeature (featureToken) {
    return this.model ? this.model.getFeatureByName(featureToken.value.slice(1, -1)) : null;
  }
}

module.exports = TermParser;
