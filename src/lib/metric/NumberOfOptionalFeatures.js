const Metric = require('./Metric');

class NumberOfOptionalFeatures extends Metric {
  getName () {
    return super.getName('Optional Features');
  }

  getDescription () {
    return super.getDescription('The number of optional features');
  }

  getValue () {
    return this.getModel() ? this.getModel().getOptionalFeatures().length : super.getValue();
  }
}

module.exports = NumberOfOptionalFeatures;
