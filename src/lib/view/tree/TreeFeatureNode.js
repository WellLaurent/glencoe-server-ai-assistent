const Common = require('../../Common');
const ConstraintDisplay = require('../ConstraintDisplay');
const CSSClass = require('../CSSClass');
const SVG = require('../../dom/SVG');
const SVGFeatureNode = require('../SVGFeatureNode');

class TreeFeatureNode extends SVGFeatureNode {
  constructor (view, feature, parentNode = null, childIndex = 0) {
    const NAME_LABEL_MAX_LENGTH = 50;

    super(view, feature, parentNode, childIndex);

    this.mod = 0;
    this.thread = null;
    this.prelim = 0;
    this.ancestor = null;
    this.change = 0;
    this.shift = 0;

    this.background = SVG.createRect();
    this.background.setClass(CSSClass.NODE_BACKGROUND);
    this.getElement().appendChild(this.background);

    this.deadIndicator = SVG.createLine();
    this.deadIndicator.setClass(CSSClass.DEAD_INDICATOR);
    this.getElement().appendChild(this.deadIndicator);

    this.nameLabel = SVG.createText(Common.truncateTextToLength(this.getNameText(), NAME_LABEL_MAX_LENGTH));
    this.nameLabel.setClass(CSSClass.NAME_LABEL);
    this.getElement().appendChild(this.nameLabel);

    this.subtreeExcludeIndicator = SVG.createTriangle();
    this.subtreeExcludeIndicator.classList.add(CSSClass.SUBTREE_INDICATOR, CSSClass.EXCLUDES);
    this.getElement().appendChild(this.subtreeExcludeIndicator);

    this.subtreeImpliesIndicator = SVG.createTriangle();
    this.subtreeImpliesIndicator.classList.add(CSSClass.SUBTREE_INDICATOR, CSSClass.IMPLIES);
    this.getElement().appendChild(this.subtreeImpliesIndicator);

    this.subtreeClosureIndicator = SVG.createTriangle();
    this.subtreeClosureIndicator.classList.add(CSSClass.SUBTREE_INDICATOR, CSSClass.CLOSURE);
    this.getElement().appendChild(this.subtreeClosureIndicator);
  }

  getMod () {
    return this.mod;
  }

  setMod (value) {
    if (typeof value !== 'number') {
      throw new TypeError("Argument 'value' must be of type 'number'");
    }

    this.mod = value;
  }

  getThread () {
    return this.thread;
  }

  setThread (value) {
    if (value && !(value instanceof TreeFeatureNode)) {
      throw new TypeError("Argument 'value' must be of type 'TreeFeatureNode'");
    }

    this.thread = value;
  }

  getPrelim () {
    return this.prelim;
  }

  setPrelim (value) {
    if (typeof value !== 'number') {
      throw new TypeError("Argument 'value' must be of type 'number'");
    }

    this.prelim = value;
  }

  getAncestor () {
    return this.ancestor;
  }

  setAncestor (value) {
    if (value && !(value instanceof TreeFeatureNode)) {
      throw new TypeError("Argument 'value' must be of type 'TreeFeatureNode'");
    }

    this.ancestor = value;
  }

  getChange () {
    return this.change;
  }

  setChange (value) {
    if (typeof value !== 'number') {
      throw new TypeError("Argument 'value' must be of type 'number'");
    }

    this.change = value;
  }

  getShift () {
    return this.shift;
  }

  setShift (value) {
    if (typeof value !== 'number') {
      throw new TypeError("Argument 'value' must be of type 'number'");
    }

    this.shift = value;
  }

  render () {
    const NAME_LABEL_MARGIN = 7;
    const INNER_NODE_ROUND_RECT_RADIUS = 5;
    const SUBTREE_INDICATOR_MARGIN = 4;
    const SUBTREE_INDICATOR_WIDTH = 20;
    const SUBTREE_INDICATOR_HEIGHT = SUBTREE_INDICATOR_WIDTH * SVG.GOLDEN_RATIO;

    super.render();

    this.width = this.nameLabel.getRenderedWidth() + (2 * NAME_LABEL_MARGIN);
    this.height = this.nameLabel.getRenderedHeight() + (2 * NAME_LABEL_MARGIN);

    this.background.setX(this.x);
    this.background.setY(this.y);
    this.background.setWidth(this.width);
    this.background.setHeight(this.height);
    if (this.getFeature().hasChildren()) {
      this.background.setBorderRadius(INNER_NODE_ROUND_RECT_RADIUS);
    }

    this.deadIndicator.setX1(this.x + this.width);
    this.deadIndicator.setY1(this.y);
    this.deadIndicator.setX2(this.x);
    this.deadIndicator.setY2(this.y + this.height);

    this.nameLabel.setX(this.x + (this.width / 2));
    this.nameLabel.setY(this.y + (this.height / 2));

    this._setSubtreeIndicator(this.subtreeExcludeIndicator, this.x + ((this.width - SUBTREE_INDICATOR_MARGIN) / 2) - SUBTREE_INDICATOR_WIDTH, this.y + this.height, SUBTREE_INDICATOR_WIDTH, SUBTREE_INDICATOR_HEIGHT);
    this._setSubtreeIndicator(this.subtreeImpliesIndicator, this.x + ((this.width + SUBTREE_INDICATOR_MARGIN) / 2), this.y + this.height, SUBTREE_INDICATOR_WIDTH, SUBTREE_INDICATOR_HEIGHT);
    this._setSubtreeIndicator(this.subtreeClosureIndicator, this.x + ((this.width - SUBTREE_INDICATOR_WIDTH) / 2), this.y + this.height, SUBTREE_INDICATOR_WIDTH, SUBTREE_INDICATOR_HEIGHT);
    this.hideSubtreeIndicators();
  }

  _setSubtreeIndicator (triangle, x, y, width, height) {
    triangle.setPoints(x, y, x + (width / 2), y + height, x + width, y);
  }

  hideSubtreeIndicators () {
    this.hideSubtreeExcludesIndicator();
    this.hideSubtreeImpliesIndicator();
    this.hideSubtreeClosureIndicator();
  }

  hideSubtreeExcludesIndicator () {
    this.subtreeExcludeIndicator.hide();
  }

  hideSubtreeImpliesIndicator () {
    this.subtreeImpliesIndicator.hide();
  }

  hideSubtreeClosureIndicator () {
    this.subtreeClosureIndicator.hide();
  }

  showSubtreeExcludesIndicator () {
    this.subtreeExcludeIndicator.show();
  }

  showSubtreeImpliesIndicator () {
    this.subtreeImpliesIndicator.show();
  }

  showSubtreeClosureIndicator () {
    this.subtreeClosureIndicator.show();
  }

  _onMouseOver () {
    super._onMouseOver();

    if (this.getView().getConstraintDisplay() === ConstraintDisplay.ALL) {
      this.getView().showAllConstraintEdges();
      this.getView().showConstraints(this);
    } else if (this.getView().getConstraintDisplay() === ConstraintDisplay.SELECTIVE) {
      this.getView().showConstraints(this);
    } else if (this.getView().getConstraintDisplay() === ConstraintDisplay.TRANSITIVE) {
      this.getView().showTransitiveClosure(this);
    }
  }

  _onMouseOut () {
    super._onMouseOut();

    this.getView().hideAllConstraints();

    if (this.getView().getConstraintDisplay() === ConstraintDisplay.ALL) {
      this.getView().showAllConstraintEdges();
    }
  }
}

module.exports = TreeFeatureNode;
