const Metric = require('./Metric');

class NumberOfCommonFeatures extends Metric {
  getName () {
    return super.getName('Common Features');
  }

  getDescription () {
    return super.getDescription('The number of common features, i.e. a feature which is part of every configuration');
  }

  getValue () {
    return this.getModel() && this.getModel().getCommonFeatures() ? this.getModel().getCommonFeatures().length : super.getValue();
  }
}

module.exports = NumberOfCommonFeatures;
