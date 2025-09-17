const Constraint = require('../../../../../lib/glencoe-lib').Constraint;

const ConstraintList = require('./ConstraintList');

class SimpleConstraintList extends ConstraintList {
  constructor (featureModel) {
    super(featureModel);

    this.element.classList.add('simpleConstraintList');

    this.setItems(featureModel && featureModel.getSimpleConstraints());
  }

  getListItemLabel (simpleConstraint) {
    const term = simpleConstraint.getTerm();
    const leftFeature = term.getLeftOperand().getFeature();
    const rightFeature = term.getRightOperand().getFeature();

    return `${leftFeature.getDistinctName()} <span class="${simpleConstraint.isExcludesConstraint() ? 'excludes' : 'implies'}">${simpleConstraint.isExcludesConstraint() ? Constraint.EXCLUDES_SIGN : Constraint.IMPLIES_SIGN}</span> ${rightFeature.getDistinctName()}`;
  }

  getListItemHint (simpleConstraint) {
    return simpleConstraint.toString();
  }
}

module.exports = SimpleConstraintList;
