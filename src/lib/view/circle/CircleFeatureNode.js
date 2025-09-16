const ConstraintDisplay = require('../ConstraintDisplay');
const CSSClass = require('../CSSClass');
const SVGFeatureNode = require('../SVGFeatureNode');
const Common = require('../../Common');
const SVG = require('../../dom/SVG');

class CircleFeatureNode extends SVGFeatureNode {
  constructor (view, feature, parentNode = null, childIndex = 0) {
    const OPTIONAL_INDICATOR_RADIUS = 4;
    const NAME_LABEL_MAX_LENGTH = 35;

    super(view, feature, parentNode, childIndex);

    this.rotation = 0;
    this.visible = true;

    this.semiCircle = CircleFeatureNode.RIGHT;

    this.optionalIndicator = SVG.createCircle(0, 0, OPTIONAL_INDICATOR_RADIUS);
    this.optionalIndicator.setClass(CSSClass.OPTIONAL_INDICATOR);
    this.getElement().appendChild(this.optionalIndicator);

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

  getX () {
    return this.view.anchorPoints.get(this.getFeature().getId()).getX();
  }

  getY () {
    return this.view.anchorPoints.get(this.getFeature().getId()).getY();
  }

  getRotation () {
    return this.rotation;
  }

  setRotation (value) {
    if (typeof value !== 'number') {
      throw new TypeError("Argument 'value' must be of type 'number'");
    }

    this.rotation = value % 360;
  }

  isVisible () {
    return this.visible;
  }

  setIsVisible (value) {
    this.visible = value;
  }

  setSemiCircle (value = CircleFeatureNode.RIGHT) {
    this.semiCircle = value;
  }

  render () {
    const NAME_LABEL_MARGIN = 7;
    const INNER_NODE_ROUND_RECT_RADIUS = 5;
    const SUBTREE_INDICATOR_MARGIN = 3;

    super.render();

    this.width = this.nameLabel.getRenderedWidth() + (2 * NAME_LABEL_MARGIN);
    this.height = this.nameLabel.getRenderedHeight() + (2 * NAME_LABEL_MARGIN);

    this.optionalIndicator.setCY(this.height / 2);

    this.background.setWidth(this.width);
    this.background.setHeight(this.height);
    if (this.getFeature().hasChildren()) {
      this.background.setBorderRadius(INNER_NODE_ROUND_RECT_RADIUS);
    }

    this.deadIndicator.setX1(this.width);
    this.deadIndicator.setY1(0);
    this.deadIndicator.setX2(0);
    this.deadIndicator.setY2(this.height);

    this.nameLabel.setX((this.semiCircle === CircleFeatureNode.LEFT ? -1 : 1) * this.width / 2);
    this.nameLabel.setY((this.semiCircle === CircleFeatureNode.LEFT ? -1 : 1) * this.height / 2);

    if (this.semiCircle === CircleFeatureNode.LEFT) {
      this.nameLabel.setAttribute('transform', 'scale(-1, -1)');
    }

    const subtreeIndicatorHeight = this.nameLabel.getRenderedHeight() / 2;
    const subtreeIndicatorWidth = subtreeIndicatorHeight / SVG.GOLDEN_RATIO;

    const x = this.width + SUBTREE_INDICATOR_MARGIN;
    this._setSubtreeIndicator(this.subtreeExcludeIndicator, x, NAME_LABEL_MARGIN, subtreeIndicatorWidth, subtreeIndicatorHeight);
    this._setSubtreeIndicator(this.subtreeImpliesIndicator, x, NAME_LABEL_MARGIN + subtreeIndicatorHeight, subtreeIndicatorWidth, subtreeIndicatorHeight);
    this._setSubtreeIndicator(this.subtreeClosureIndicator, x, (this.height - subtreeIndicatorHeight) / 2, subtreeIndicatorWidth, subtreeIndicatorHeight);
    this.hideSubtreeIndicators();

    // set position and rotation
    this.getElement().setAttribute('transform', `translate(${this.x},${this.y}) rotate(${this.rotation})`);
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

CircleFeatureNode.RIGHT = 0;
CircleFeatureNode.LEFT = 1;

module.exports = CircleFeatureNode;
