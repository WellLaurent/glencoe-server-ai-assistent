const Metric = require('./Metric');

class NumberOfVariantFeatures extends Metric {
  getName () {
    return super.getName('Variant Features');
  }

  getDescription () {
    return super.getDescription('The number of variant features, i.e. a feature which is neither common nor dead');
  }

  getValue () {
    let value = super.getValue();

    if (this.getModel()) {
      const variantFeatures = this.getModel().getVariantFeatures();
      if (variantFeatures) {
        value = variantFeatures.length;
      }
    }

    return value;
  }
}

module.exports = NumberOfVariantFeatures;
