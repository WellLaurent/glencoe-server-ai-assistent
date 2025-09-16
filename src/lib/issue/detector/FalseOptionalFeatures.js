const IssueDetector = require('../IssueDetector');
const IssueLevel = require('../IssueLevel');

class FalseOptionalFeatures extends IssueDetector {
  getId () {
    return 'false-optional';
  }

  getName () {
    return super.getName('False Optional Feature');
  }

  getDescription (feature) {
    return super.getDescription(feature.getDistinctName(), `"${feature.getDistinctName()}" is modeled optional but is part of every configuration`);
  }

  getLevel () {
    return IssueLevel.WARNING;
  }

  _getAffectedFeatures () {
    return super._getAffectedFeatures().concat(this.getModel() && this.getModel().getFalseOptionalFeatures() ? this.getModel().getFalseOptionalFeatures() : []);
  }
}

module.exports = FalseOptionalFeatures;
