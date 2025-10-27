const BinaryTerm = require('./BinaryTerm');
const FeatureTerm = require('./FeatureTerm');
const Model = require('../Model');
const NaryTerm = require('./NaryTerm');
const Term = require('./Term');
const UnaryTerm = require('./UnaryTerm');

class TermContainer extends Model {
  constructor (id, term) {
    super(id);

    this._setTerm(term);
  }

  getTerm () {
    return this.term;
  }

  _setTerm (term) {
    if (!(term instanceof Term)) {
      throw new TypeError("Argument 'term' must be of type 'Term'");
    }
    this.term = term;
  }

  getFeatures () {
    return TermContainer.collectFeaturesInTerm(this.getTerm());
  }

  clone (featureModel) {
    return new this.constructor(this.getId(), this.getTerm().clone(featureModel));
  }

  toString (options = null) {
    options = options || {};
    options.useName = options.useName || true;

    return this.getTerm().toString(options);
  }

  static collectFeaturesInTerm (term) {
    if (term instanceof FeatureTerm) {
      return new Set([term.getFeature()]);
    } else if (term instanceof UnaryTerm) {
      return TermContainer.collectFeaturesInTerm(term.getOperand());
    } else if (term instanceof BinaryTerm) {
      return new Set([...TermContainer.collectFeaturesInTerm(term.getLeftOperand()), ...TermContainer.collectFeaturesInTerm(term.getRightOperand())]);
    } else if (term instanceof NaryTerm) {
      const features = new Set();
      for (const operand of term.getOperands()) {
        for (const feature of TermContainer.collectFeaturesInTerm(operand)) {
          features.add(feature);
        }
      }
      return features;
    } else {
      throw new TypeError(`Invalid term type ${term.constructor.name}`);
    }
  }
}

module.exports = TermContainer;
