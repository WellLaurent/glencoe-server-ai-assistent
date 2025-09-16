const Metric = require('./Metric');

class NumberOfAdvancedConstraints extends Metric {
  getName () {
    return super.getName('Advanced Constraints');
  }

  getDescription () {
    return super.getDescription('The number of advanced constraints');
  }

  getValue () {
    return this.getModel() ? this.getModel().getAdvancedConstraints().length : super.getValue();
  }
}

module.exports = NumberOfAdvancedConstraints;
