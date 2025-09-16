const Metric = require('./Metric');

class NumberOfConfigurations extends Metric {
  getName () {
    return super.getName('Configurations');
  }

  getDescription () {
    return super.getDescription('The number of configurations');
  }

  getValue () {
    return this.getModel() ? this.getModel().getConfigurations().length : super.getValue();
  }
}

module.exports = NumberOfConfigurations;
