const IssueDetector = require('../IssueDetector');
const IssueLevel = require('../IssueLevel');
const FeatureType = require('../../model/FeatureType');

class GenorMin extends IssueDetector {
  getId () {
    return 'genor-min';
  }

  getName () {
    return super.getName('Selection with invalid lower cardinality');
  }

  getDescription (feature) {
    return super.getDescription(feature.getDistinctName(), `"${feature.getDistinctName()}" has a higher lower cardinality than its number of child features`);
  }

  getLevel () {
    return IssueLevel.ERROR;
  }

  _getAffectedFeatures () {
    return super._getAffectedFeatures().concat(this.getModel() ? Array.from(this.getModel().getFeatures().values()).filter(feature => feature.getType() === FeatureType.GENOR && feature.getChildCount() > 0 && feature.getChildCount() < feature.getMinimal()) : []);
  }
}

module.exports = GenorMin;
