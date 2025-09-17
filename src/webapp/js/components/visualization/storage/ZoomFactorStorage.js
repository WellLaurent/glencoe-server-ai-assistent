const glencoe = require('../../../../../lib/glencoe-lib');
const FeatureModel = glencoe.FeatureModel;
const View = glencoe.View;

class ZoomFactorStorage {
  constructor () {
    this.zoomFactors = new Map();
  }

  store (featureModel, view, zoomFactor) {
    if (!(featureModel instanceof FeatureModel)) {
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }
    if (!(view instanceof View)) {
      throw new TypeError("Argument 'view' must be of type 'View'");
    }
    if (typeof zoomFactor !== 'number') {
      throw new TypeError("Argument 'zoomFactor' must be of type 'number'");
    }

    if (!this.zoomFactors.has(featureModel.getId())) {
      this.zoomFactors.set(featureModel.getId(), new Map());
    }
    this.zoomFactors.get(featureModel.getId()).set(view.getId(), zoomFactor);
  }

  restore (featureModel, view, defaultZoomFactor = 1.0) {
    if (typeof defaultZoomFactor !== 'number') {
      throw new TypeError("Argument 'defaultZoomFactor' must be of type 'number'");
    }

    return this.isStored(featureModel, view) ? this.zoomFactors.get(featureModel.getId()).get(view.getId()) : defaultZoomFactor;
  }

  isStored (featureModel, view) {
    return this.zoomFactors.has(featureModel.getId()) && this.zoomFactors.get(featureModel.getId()).has(view.getId());
  }
}

module.exports = ZoomFactorStorage;
