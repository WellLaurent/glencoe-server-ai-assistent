const FeatureNode = require('./FeatureNode');

class HTMLFeatureNode extends FeatureNode {
  constructor (view, feature, parentNode = null, childIndex = 0) {
    super(view, feature, parentNode, childIndex);
  }

  createElement () {
    return document.createElement('div');
  }

  getX () {
    return this.getElement().offsetLeft;
  }

  getY () {
    return this.getElement().offsetTop;
  }

  getWidth () {
    return this.getElement().offsetWidth;
  }

  getHeight () {
    return this.getElement().offsetHeight;
  }
}

module.exports = HTMLFeatureNode;
