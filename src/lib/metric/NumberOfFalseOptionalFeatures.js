const Metric = require('./Metric');

class NumberOfFalseOptionalFeatures extends Metric {
  getName () {
    return super.getName('False Optional Features');
  }

  getDescription () {
    return super.getDescription('The number of false optional features, i.e. a feature which is optional but part of every configuration');
  }

  getValue () {
    return this.getModel() && this.getModel().getFalseOptionalFeatures() ? this.getModel().getFalseOptionalFeatures().length : super.getValue();
  }
}

module.exports = NumberOfFalseOptionalFeatures;
