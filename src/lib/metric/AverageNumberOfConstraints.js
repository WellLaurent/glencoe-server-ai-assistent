const Metric = require('./Metric');

class AverageNumberOfConstraints extends Metric {
  getName () {
    return super.getName('Avg. Constraints per Feature');
  }

  getDescription () {
    return super.getDescription('The average number of constraints per feature');
  }

  getValue () {
    if (!this.getModel()) {
      return super.getValue();
    }

    const numberOfConstraints = this.getModel().getConstraints().length;
    const numberOfFeatures = this.getModel().getFeatures().size;
    return this.getModel() ? numberOfConstraints / numberOfFeatures : super.getValue();
  }
}

module.exports = AverageNumberOfConstraints;
