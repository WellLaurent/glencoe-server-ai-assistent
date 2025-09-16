const ConstraintDisplay = require('./ConstraintDisplay');
const FeatureModel = require('../model/FeatureModel');
const Point = require('./Point');
const SimpleConstraints = require('../constraints/SimpleConstraints');
const TransitiveClosures = require('../constraints/TransitiveClosures');
const ViewState = require('./ViewState');

class View {
  constructor () {
    this.element = document.createElement('div');
    this.element.classList.add('view');

    this.featureModel = null;
    this.constraintDisplay = ConstraintDisplay.NONE;
    this.state = null;

    this.simpleConstraints = null;
    this.transitiveClosures = null;

    this.featureNodes = null;
  }

  getId () {
    return this.constructor.name;
  }

  getName () {
    return this.constructor.name;
  }

  getSupportedConstraintDisplayTypes () {
    return [];
  }

  getWidth () {
    return this.element.getBoundingClientRect().width;
  }

  getHeight () {
    return this.element.getBoundingClientRect().height;
  }

  getElement () {
    return this.element;
  }

  getFeatureModel () {
    return this.featureModel;
  }

  getConstraintDisplay () {
    return this.constraintDisplay;
  }

  getState () {
    return this.state;
  }

  getSimpleConstraints () {
    return this.simpleConstraints;
  }

  getTransitiveClosures () {
    return this.transitiveClosures;
  }

  getFeatureNodes () {
    return this.featureNodes;
  }

  getFeatureNode (feature) {
    return this.featureNodes && this.featureNodes.get(feature.getId());
  }

  _addFeatureNode (featureNode) {
    this.featureNodes.set(featureNode.getFeature().getId(), featureNode);
  }

  render (featureModel, constraintDisplay, viewState) {
    if (!(featureModel instanceof FeatureModel)) {
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }
    if (!Object.values(ConstraintDisplay).includes(constraintDisplay)) {
      throw new TypeError("Argument 'constraintDisplay' must be of type 'ConstraintDisplay'");
    }
    if (!(viewState instanceof ViewState)) {
      throw new TypeError("Argument 'viewState' must be of type 'ViewState'");
    }

    this._removeChildNodes();

    this.element.classList.remove(View.CSS_CLASS_CONFIG);
    if (viewState.getConfiguration()) {
      this.element.classList.add(View.CSS_CLASS_CONFIG);
    }

    this.featureModel = featureModel;
    this.constraintDisplay = constraintDisplay;
    this.state = viewState;

    this.simpleConstraints = SimpleConstraints.get(featureModel);
    this.transitiveClosures = TransitiveClosures.get(featureModel);

    this.featureNodes = new Map();
  }

  _removeChildNodes () {
    while (this.element.hasChildNodes()) {
      this.element.removeChild(this.element.firstChild);
    }
  }

  getCenter (feature) {
    let result = null;

    const featureNode = this.getFeatureNode(feature);
    if (featureNode) {
      result = new Point(featureNode.getX() + (featureNode.getWidth() / 2), featureNode.getY() + (featureNode.getHeight() / 2));
    }

    return result;
  }

  highlight () {
    if (this.featureNodes) {
      this.featureNodes.forEach(featureNode => featureNode.highlight(this.state.isHighlighted(featureNode.getFeature())));
    }
  }
}

View.CSS_CLASS_CONFIG = 'config';

module.exports = View;
