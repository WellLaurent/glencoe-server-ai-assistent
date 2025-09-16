const BigNumber = require('bignumber.js');

const NumberOfPossibleConfigurations = require('./NumberOfPossibleConfigurations');

class PartialVariability extends NumberOfPossibleConfigurations {
  getName () {
    return super.getName('Partial Variability');
  }

  getDescription () {
    return super.getDescription('The ratio between the number of possible configurations and 2ⁿ-1 where n is the number of variant features');
  }

  getValue () {
    return super.getValue() && this.getModel().getVariantFeatures() && new BigNumber(super.getValue()).div(new BigNumber(2).pow(this.getModel().getVariantFeatures().length).minus(1));
  }
}

module.exports = PartialVariability;
