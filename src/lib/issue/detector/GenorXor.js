const IssueDetector = require('../IssueDetector');
const IssueLevel = require('../IssueLevel');
const FeatureType = require('../../model/FeatureType');

class GenorXor extends IssueDetector {
  getId () {
    return 'genor-xor';
  }

  getName () {
    return super.getName('Selection instead of Alternative');
  }

  getDescription (feature) {
    return super.getDescription(feature.getDistinctName(), `"${feature.getDistinctName()}" is modeled as a selection with both cardinalities set to 1 which is equivalent to an alternative`);
  }

  getLevel () {
    return IssueLevel.WARNING;
  }

  _getAffectedFeatures () {
    return super._getAffectedFeatures().concat(this.getModel() ? Array.from(this.getModel().getFeatures().values()).filter(feature => feature.getType() === FeatureType.GENOR && feature.getMinimal() === 1 && feature.getMaximal() === 1) : []);
  }
}

module.exports = GenorXor;
