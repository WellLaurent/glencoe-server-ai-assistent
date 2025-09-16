const Metric = require('./Metric');

class NumberOfFeatures extends Metric {
  getName () {
    return super.getName('Features');
  }

  getDescription () {
    return super.getDescription('The total number of features');
  }

  getValue () {
    return this.getModel() ? this.getModel().getFeatures().size : super.getValue();
  }
}

module.exports = NumberOfFeatures;
