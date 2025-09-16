const Metric = require('./Metric');

class NumberOfSimpleConstraints extends Metric {
  getName () {
    return super.getName('Simple Constraints');
  }

  getDescription () {
    return super.getDescription('The number of simple constraints, i.e. a mutual exclusion of two features or a requirement by a feature');
  }

  getValue () {
    return this.getModel() ? this.getModel().getSimpleConstraints().length : super.getValue();
  }
}

module.exports = NumberOfSimpleConstraints;
