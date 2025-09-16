const Metric = require('./Metric');

class NumberOfDeadFeatures extends Metric {
  getName () {
    return super.getName('Dead Features');
  }

  getDescription () {
    return super.getDescription('The number of dead features, i.e. a feature which is not part of any configuration');
  }

  getValue () {
    return this.getModel() && this.getModel().getDeadFeatures() ? this.getModel().getDeadFeatures().length : super.getValue();
  }
}

module.exports = NumberOfDeadFeatures;
