const Metric = require('./Metric');

class NumberOfPossibleConfigurations extends Metric {
  getName () {
    return super.getName('Possible Configurations');
  }

  getDescription () {
    return super.getDescription('The number of possible configurations');
  }

  getValue () {
    return this.getModel()?.getPossibleConfigurations() === null ? super.getValue() : this.getModel().getPossibleConfigurations();
  }
}

module.exports = NumberOfPossibleConfigurations;
