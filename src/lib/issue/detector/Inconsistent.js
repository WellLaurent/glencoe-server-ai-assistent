const IssueDetector = require('../IssueDetector');
const IssueLevel = require('../IssueLevel');

class Inconsistent extends IssueDetector {
  getId () {
    return 'inconsistent';
  }

  getName () {
    return super.getName('Inconsistent');
  }

  getDescription (feature) {
    return super.getDescription(feature.getModel().getName(), `Feature model "${feature.getModel().getName()}" is inconsistent and therefore does not have any possible configuration`);
  }

  getLevel () {
    return IssueLevel.ERROR;
  }

  _getAffectedFeatures () {
    return super._getAffectedFeatures().concat(this.getModel() && this.getModel().isConsistent() === false ? [this.getModel().getRoot()] : []);
  }
}

module.exports = Inconsistent;
