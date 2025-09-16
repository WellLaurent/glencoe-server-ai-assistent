const IssueDetector = require('../IssueDetector');
const IssueLevel = require('../IssueLevel');
const SimpleConstraints = require('../../constraints/SimpleConstraints');

class MutualExclusiveCommonFeatures extends IssueDetector {
  getId () {
    return 'mutual-exclusive-common';
  }

  getName () {
    return super.getName('Mutual Exclusive Common Features');
  }

  getDescription (feature) {
    return super.getDescription(feature.getDistinctName(), `"${feature.getDistinctName()}" is a common feature and excludes another common feature`);
  }

  getLevel () {
    return IssueLevel.ERROR;
  }

  _getAffectedFeatures () {
    const result = new Set();

    if (this.getModel()) {
      const simpleConstraints = SimpleConstraints.get(this.getModel());

      Array.from(this.getModel().getFeatures().values()).forEach(feature => {
        if (feature.isMandatory() && MutualExclusiveCommonFeatures.allParentsAreMandatory(feature)) {
          simpleConstraints.getExcludedFeatures(feature).forEach(excludedFeature => {
            if (excludedFeature.isMandatory() && MutualExclusiveCommonFeatures.allParentsAreMandatory(excludedFeature)) {
              result.add(feature);
              result.add(excludedFeature);
            }
          });
        }
      });
    }

    return super._getAffectedFeatures().concat(Array.from(result));
  }

  static allParentsAreMandatory (feature) {
    let parentFeature = feature.getParent();
    while (parentFeature) {
      if (parentFeature.isOptional()) {
        return false;
      }
      parentFeature = parentFeature.getParent();
    }

    return true;
  }
}

module.exports = MutualExclusiveCommonFeatures;
