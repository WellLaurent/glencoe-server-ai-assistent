const glencoe = require('../../../../../lib/glencoe-lib');
const FeatureModel = glencoe.FeatureModel;
const Point = glencoe.Point;
const View = glencoe.View;

class PositionStorage {
  constructor () {
    this.positions = new Map();
  }

  store (featureModel, view, x, y) {
    if (!(featureModel instanceof FeatureModel)) {
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }
    if (!(view instanceof View)) {
      throw new TypeError("Argument 'view' must be of type 'View'");
    }
    if (typeof x !== 'number') {
      throw new TypeError("Argument 'x' must be of type 'number'");
    }
    if (typeof y !== 'number') {
      throw new TypeError("Argument 'y' must be of type 'number'");
    }

    if (!this.positions.has(featureModel.getId())) {
      this.positions.set(featureModel.getId(), new Map());
    }
    this.positions.get(featureModel.getId()).set(view.getId(), new Point(x, y));
  }

  restore (featureModel, view, defaultPoint = new Point()) {
    if (!(defaultPoint instanceof Point)) {
      throw new TypeError("Argument 'defaultPoint' must be of type 'Point'");
    }

    return this.isStored(featureModel, view) ? this.positions.get(featureModel.getId()).get(view.getId()) : defaultPoint;
  }

  isStored (featureModel, view) {
    return this.positions.has(featureModel.getId()) && this.positions.get(featureModel.getId()).has(view.getId());
  }
}

module.exports = PositionStorage;
