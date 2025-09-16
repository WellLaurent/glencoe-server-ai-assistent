const IssueDetector = require('../IssueDetector');
const IssueLevel = require('../IssueLevel');
const FeatureType = require('../../model/FeatureType');

class GenorMandatory extends IssueDetector {
  getId () {
    return 'genor-mandatory';
  }

  getName () {
    return super.getName('Selection with invalid number of mandatory child features');
  }

  getDescription (feature) {
    return super.getDescription(feature.getDistinctName(), `"${feature.getDistinctName()}" has more mandatory child features than its upper cardinality allows`);
  }

  getLevel () {
    return IssueLevel.ERROR;
  }

  _getAffectedFeatures () {
    return super._getAffectedFeatures().concat(this.getModel() ? Array.from(this.getModel().getFeatures().values()).filter(feature => feature.getType() === FeatureType.GENOR && feature.getMandatoryChildCount() > feature.getMaximal()) : []);
  }
}

module.exports = GenorMandatory;
