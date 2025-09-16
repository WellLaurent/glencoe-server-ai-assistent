const IssueDetector = require('../IssueDetector');
const IssueLevel = require('../IssueLevel');

class DeadFeatures extends IssueDetector {
  getId () {
    return 'dead';
  }

  getName () {
    return super.getName('Dead Feature');
  }

  getDescription (feature) {
    return super.getDescription(feature.getDistinctName(), `"${feature.getDistinctName()}" is not part of any configuration`);
  }

  getLevel () {
    return IssueLevel.WARNING;
  }

  _getAffectedFeatures () {
    return super._getAffectedFeatures().concat(this.getModel() && this.getModel().getDeadFeatures() ? this.getModel().getDeadFeatures() : []);
  }
}

module.exports = DeadFeatures;
