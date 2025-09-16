const IssueDetector = require('../IssueDetector');
const IssueLevel = require('../IssueLevel');

class SimpleConstraintSamePath extends IssueDetector {
  getId () {
    return 'constraint-same-path';
  }

  getName () {
    return super.getName('Simple constraint with feature on same path');
  }

  getDescription (feature) {
    return super.getDescription(feature.getDistinctName(), `"${feature.getDistinctName()}" is linked to another feature on the same path by a simple constraint`);
  }

  getLevel () {
    return IssueLevel.WARNING;
  }

  _getAffectedFeatures () {
    const affectedFeatures = [];

    if (this.getModel()) {
      this.getModel().getSimpleConstraints().forEach(simpleConstraint => {
        const leftFeature = simpleConstraint.getTerm().getLeftOperand().getFeature();
        const rightFeature = simpleConstraint.getTerm().getRightOperand().getFeature();

        if (leftFeature.isParent(rightFeature, true)) {
          affectedFeatures.push(leftFeature);
        }

        if (rightFeature.isParent(leftFeature, true)) {
          affectedFeatures.push(rightFeature);
        }
      });
    }

    return super._getAffectedFeatures().concat(affectedFeatures);
  }
}

module.exports = SimpleConstraintSamePath;
