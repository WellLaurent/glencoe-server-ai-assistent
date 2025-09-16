const Common = require('../Common');
const CSSClass = require('./CSSClass');
const Event = require('../Event');
const Feature = require('../model/Feature');
const FeatureDecision = require('../model/FeatureDecision');
const FeatureType = require('../model/FeatureType');
const View = require('./View');

class FeatureNode {
  constructor (view, feature, parentNode = null, childIndex = 0) {
    if (!(view instanceof View)) {
      throw new TypeError("Argument 'view' must be of type 'View'");
    }
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }
    if (parentNode && !(parentNode instanceof this.constructor)) {
      throw new TypeError(`Argument 'parentNode' must be of type ${this.constructor.name}`);
    }
    if (!Common.isNaturalNumber(childIndex)) {
      throw new TypeError("Argument 'childIndex' must be a non-negative integer");
    }

    this.view = view;
    this.feature = feature;

    this.parentNode = parentNode;
    this.childIndex = childIndex;

    this.childNodes = [];

    this.decision = FeatureDecision.UNDECIDED;

    const configuration = view.getState().getConfiguration();
    if (configuration) {
      this.decision = configuration.getDecision(feature);
    }

    this.element = this.createElement();
    this.element.id = feature.getId();

    this.setCSSClass(CSSClass.DEFAULT);

    this.element.addEventListener('mouseover', this._onMouseOver.bind(this));
    this.element.addEventListener('mouseout', this._onMouseOut.bind(this));

    this.view._addFeatureNode(this);
    if (parentNode) {
      parentNode._addChildNode(this);
    }
  }

  getView () {
    return this.view;
  }

  getFeature () {
    return this.feature;
  }

  getParentNode () {
    return this.parentNode;
  }

  getChildIndex () {
    return this.childIndex;
  }

  hasChildren () {
    return this.getChildCount() > 0;
  }

  getChildCount () {
    return this.getChildNodes().length;
  }

  getChildNode (childIndex) {
    return this.getChildNodes()[childIndex];
  }

  getChildNodes () {
    return this.childNodes;
  }

  _addChildNode (featureNode) {
    this.childNodes.push(featureNode);
  }

  isUserSelected () {
    return this.decision === FeatureDecision.USER_SELECTED;
  }

  isUserDeselected () {
    return this.decision === FeatureDecision.USER_DESELECTED;
  }

  isSystemSelected () {
    return this.decision === FeatureDecision.SYSTEM_SELECTED;
  }

  isSystemDeselected () {
    return this.decision === FeatureDecision.SYSTEM_DESELECTED;
  }

  isHighlighted () {
    return this.view.getState().isHighlighted(this.feature);
  }

  getElement () {
    return this.element;
  }

  createElement () {
    // this method is meant to be overridden
  }

  getCSSClass () {
    return this.cssClass;
  }

  setCSSClass (cssClass) {
    this.cssClass = cssClass;

    this.element.setAttribute('class', CSSClass.NODE);
    this.element.classList.add(this.cssClass);

    if (this.feature.isOptional()) {
      this.element.classList.add(CSSClass.OPTIONAL);
    }
    if (this.feature.isFalseOptional()) {
      this.element.classList.add(CSSClass.FALSE_OPTIONAL);
    }
    if (this.feature.isCommon()) {
      this.element.classList.add(CSSClass.COMMON);
    }
    if (this.feature.isUnique()) {
      this.element.classList.add(CSSClass.UNIQUE);
    }
    if (this.feature.isDead()) {
      this.element.classList.add(CSSClass.DEAD);
    }

    if (this.isUserSelected()) {
      this.element.classList.add(CSSClass.USER_SELECTED);
    }
    if (this.isUserDeselected()) {
      this.element.classList.add(CSSClass.USER_DESELECTED);
    }
    if (this.isSystemSelected()) {
      this.element.classList.add(CSSClass.SYSTEM_SELECTED);
    }
    if (this.isSystemDeselected()) {
      this.element.classList.add(CSSClass.SYSTEM_DESELECTED);
    }

    if (this.isHighlighted()) {
      this.element.classList.add(CSSClass.HIGHLIGHT);
    }
  }

  render () {
    // this method is meant to be overridden
  }

  getX () {
    // this method is meant to be overridden
  }

  getY () {
    // this method is meant to be overridden
  }

  getWidth () {
    // this method is meant to be overridden
  }

  getHeight () {
    // this method is meant to be overridden
  }

  highlight (value = true) {
    if (value) {
      this.element.classList.add(CSSClass.HIGHLIGHT);
    } else {
      this.element.classList.remove(CSSClass.HIGHLIGHT);
    }
  }

  getNameText () {
    return (!this.feature.hasChildren() ? '' : (this.view.getState().isFolded(this.feature) ? '►  ' : '▼  ')) + this.feature.getName();
  }

  getCardinalitiesText () {
    let result;
    const childCount = this.feature.getChildCount();

    switch (this.feature.getType()) {
      case FeatureType.XOR:
        result = '1';
        break;
      case FeatureType.OR:
        result = '1';
        if (childCount > 1) {
          result += `-${this.feature.getChildCount()}`;
        }
        break;
      case FeatureType.GENOR:
        if (this.feature.getMinimal() === 1 && this.feature.getMaximal() === 1) {
          result = '1';
        } else {
          result = `${this.feature.getMinimal()}-${this.feature.getMaximal()}`;
        }
        break;
      default:
        result = '';
    }

    return result;
  }

  _onMouseOver () {
    this.setCSSClass(CSSClass.HOVER);

    Event.emit(FeatureNode.HOVERED, this.feature);
  }

  _onMouseOut () {
    this.setCSSClass(CSSClass.DEFAULT);

    Event.emit(FeatureNode.HOVERED, null);
  }
}

FeatureNode.HOVERED = 'GLENCOE_FEATURENODE_HOVERED';

module.exports = FeatureNode;
