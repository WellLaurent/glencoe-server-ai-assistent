const Metric = require('./Metric');

class NumberOfConstraints extends Metric {
  getName () {
    return super.getName('Constraints');
  }

  getDescription () {
    return super.getDescription('The total number of constraints');
  }

  getValue () {
    return this.getModel() ? this.getModel().getConstraints().length : super.getValue();
  }
}

module.exports = NumberOfConstraints;
