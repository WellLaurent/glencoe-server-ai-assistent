const Metric = require('./Metric');

class NumberOfUniqueFeatures extends Metric {
  getName () {
    return super.getName('Unique Features');
  }

  getDescription () {
    return super.getDescription('The number of unique features, i.e. a feature which is part of exactly one configuration');
  }

  getValue () {
    return this.getModel() && this.getModel().getUniqueFeatures() ? this.getModel().getUniqueFeatures().length : super.getValue();
  }
}

module.exports = NumberOfUniqueFeatures;
