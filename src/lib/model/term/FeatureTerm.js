const Term = require('./Term');
const Feature = require('../Feature');

class FeatureTerm extends Term {
  constructor (feature) {
    super();

    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'value' must be of type 'Feature'");
    }
    this.feature = feature;
  }

  getFeature () {
    return this.feature;
  }

  getId () {
    return this.feature.getId();
  }

  isLiteral () {
    return true;
  }

  clone (featureModel) {
    return new FeatureTerm(featureModel.getFeature(this.getId()));
  }

  _toSPASS () {
    return new FeatureTerm(this.feature);
  }

  toString (options = null) {
    options = options || {};
    options.pseudonymize = options.pseudonymize || false;
    options.useName = options.useName || false;

    let id = this.getId();
    if (options.pseudonymize) {
      id = this.feature.getPseudonym();
    } else if (options.useName) {
      id = this.feature.getDistinctName();
    }
    return `"${id}"`;
  }
}

module.exports = FeatureTerm;
