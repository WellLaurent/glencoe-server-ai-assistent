const FeatureNode = require('./FeatureNode');
const SVG = require('../dom/SVG');

class SVGFeatureNode extends FeatureNode {
  constructor (view, feature, parentNode = null, childIndex = 0) {
    super(view, feature, parentNode, childIndex);

    this.x = 0;
    this.y = 0;
    this.width = 0;
    this.height = 0;
  }

  createElement () {
    return SVG.createGroup(this.getFeature().getHint());
  }

  getX () {
    return this.x;
  }

  setX (value) {
    if (typeof value !== 'number') {
      throw new TypeError("Argument 'value' must be of type 'number'");
    }

    this.x = value;
  }

  getY () {
    return this.y;
  }

  setY (value) {
    if (typeof value !== 'number') {
      throw new TypeError("Argument 'value' must be of type 'number'");
    }

    this.y = value;
  }

  getWidth () {
    return this.width;
  }

  getHeight () {
    return this.height;
  }
}

module.exports = SVGFeatureNode;
