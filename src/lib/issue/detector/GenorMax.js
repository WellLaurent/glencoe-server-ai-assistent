const IssueDetector = require('../IssueDetector');
const IssueLevel = require('../IssueLevel');
const FeatureType = require('../../model/FeatureType');

class GenorMax extends IssueDetector {
  getId () {
    return 'genor-max';
  }

  getName () {
    return super.getName('Selection with curious upper cardinality');
  }

  getDescription (feature) {
    return super.getDescription(feature.getDistinctName(), `"${feature.getDistinctName()}" has a higher upper cardinality than its number of child features`);
  }

  getLevel () {
    return IssueLevel.WARNING;
  }

  _getAffectedFeatures () {
    return super._getAffectedFeatures().concat(this.getModel() ? Array.from(this.getModel().getFeatures().values()).filter(feature => feature.getType() === FeatureType.GENOR && feature.getChildCount() > 0 && feature.getChildCount() < feature.getMaximal()) : []);
  }
}

module.exports = GenorMax;
