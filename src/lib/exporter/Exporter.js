const FeatureModel = require('../model/FeatureModel');

class Exporter {
  export (featureModel, pseudonymize = false) {
    if (!(featureModel instanceof FeatureModel)) {
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }
    if (!featureModel.getRoot()) {
      throw new Error('Feature model has no root feature');
    }

    this.pseudonymize = pseudonymize;

    return '';
  }

  getMIMEType () {
    throw new Error('Exporter.getMIMEType() is abstract');
  }

  getFileExtension () {
    throw new Error('Exporter.getFileExtension() is abstract');
  }
}

module.exports = Exporter;
