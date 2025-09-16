const IssueDetector = require('../IssueDetector');
const IssueLevel = require('../IssueLevel');
const FeatureType = require('../../model/FeatureType');

class XorMandatory extends IssueDetector {
  getId () {
    return 'xor-mandatory';
  }

  getName () {
    return super.getName('Alternative with invalid number of mandatory child features');
  }

  getDescription (feature) {
    return super.getDescription(feature.getDistinctName(), `"${feature.getDistinctName()}" has more than one mandatory child feature which is invalid for alternatives`);
  }

  getLevel () {
    return IssueLevel.ERROR;
  }

  _getAffectedFeatures () {
    return super._getAffectedFeatures().concat(this.getModel() ? Array.from(this.getModel().getFeatures().values()).filter(feature => feature.getType() === FeatureType.XOR && feature.getMandatoryChildCount() > 1) : []);
  }
}

module.exports = XorMandatory;
