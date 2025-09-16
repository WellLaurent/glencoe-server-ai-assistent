const Feature = require('../model/Feature');

class Issue {
  constructor (detector, feature) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    this.detector = detector;
    this.feature = feature;
  }

  getDetector () {
    return this.detector;
  }

  getFeature () {
    return this.feature;
  }

  getLevel () {
    return this.getDetector().getLevel();
  }

  getDescription () {
    return this.getDetector().getDescription(this.getFeature());
  }
}

module.exports = Issue;
