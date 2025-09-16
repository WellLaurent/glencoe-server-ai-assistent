const ConstraintList = require('./ConstraintList');

class AdvancedConstraintList extends ConstraintList {
  constructor (featureModel) {
    super(featureModel);

    this.setItems(featureModel && featureModel.getAdvancedConstraints());
  }
}

module.exports = AdvancedConstraintList;
