const BigNumber = require('bignumber.js');

const NumberOfPossibleConfigurations = require('./NumberOfPossibleConfigurations');

class Variability extends NumberOfPossibleConfigurations {
  getName () {
    return super.getName('Variability');
  }

  getDescription () {
    return super.getDescription('The ratio between the number of possible configurations and 2ⁿ-1 where n is the number of features');
  }

  getValue () {
    return super.getValue() && new BigNumber(super.getValue()).div(new BigNumber(2).pow(this.getModel().getFeatures().size).minus(1));
  }
}

module.exports = Variability;
