const Metric = require('./Metric');

class MaximalNumberOfConstraints extends Metric {
  getName () {
    return super.getName('Max. Constraints per Feature');
  }

  getDescription () {
    return super.getDescription('The maximal number of constraints per feature');
  }

  getValue () {
    return this.getModel() ? Array.from(this.getModel().getFeatures().values()).reduce((max, feature) => Math.max(max, this.getModel().getConstraints(feature).length), 0) : super.getValue();
  }
}

module.exports = MaximalNumberOfConstraints;
