const IssueDetector = require('../IssueDetector');
const IssueLevel = require('../IssueLevel');
const FeatureType = require('../../model/FeatureType');

class GenorOr extends IssueDetector {
  getId () {
    return 'genor-or';
  }

  getName () {
    return super.getName('Selection with unnecessary cardinalites');
  }

  getDescription (feature) {
    return super.getDescription(feature.getDistinctName(), `"${feature.getDistinctName()}" is modeled as a selection with explicit cardinalities which are unnecessary if the lower one is set to 1 and the upper one is set to the number of its child features`);
  }

  getLevel () {
    return IssueLevel.WARNING;
  }

  _getAffectedFeatures () {
    return super._getAffectedFeatures().concat(this.getModel() ? Array.from(this.getModel().getFeatures().values()).filter(feature => feature.getType() === FeatureType.GENOR && feature.getMinimal() === 1 && feature.getMaximal() === feature.getChildCount()) : []);
  }
}

module.exports = GenorOr;
