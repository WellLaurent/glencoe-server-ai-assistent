const ConstraintDisplay = require('../ConstraintDisplay');
const CSSClass = require('../CSSClass');
const FeatureType = require('../../model/FeatureType');
const SVG = require('../../dom/SVG');
const SVGFeatureNode = require('../SVGFeatureNode');

class IcicleFeatureNode extends SVGFeatureNode {
  constructor (view, feature, parentNode = null, childIndex = 0) {
    const NODE_HEIGHT = 50;

    super(view, feature, parentNode, childIndex);

    this.width = IcicleFeatureNode.MINIMAL_WIDTH;
    this.height = NODE_HEIGHT;

    this.background = SVG.createRect();
    this.background.setClass(CSSClass.NODE_BACKGROUND);
    this.getElement().appendChild(this.background);

    this.deadIndicator = SVG.createLine();
    this.deadIndicator.setClass(CSSClass.DEAD_INDICATOR);
    this.getElement().appendChild(this.deadIndicator);

    this.nameLabel = SVG.createText();
    this.nameLabel.setClass(CSSClass.NAME_LABEL);
    this.getElement().appendChild(this.nameLabel);

    this.optionalIndicator = SVG.createCircle();
    this.optionalIndicator.setClass(CSSClass.OPTIONAL_INDICATOR);
    this.getElement().appendChild(this.optionalIndicator);

    const typeGroup = SVG.createGroup();
    if (feature.getType() === FeatureType.FEATURE) {
      typeGroup.hide();
    }
    this.getElement().appendChild(typeGroup);

    this.typeIndicator = SVG.createLine();
    this.typeIndicator.setClass(CSSClass.TYPE_INDICATOR);
    typeGroup.appendChild(this.typeIndicator);

    this.cardinalitiesLabel = SVG.createText();
    this.cardinalitiesLabel.setClass(CSSClass.CARDINALITIES_LABEL);
    this.cardinalitiesLabel.textContent = this.getCardinalitiesText();
    typeGroup.appendChild(this.cardinalitiesLabel);

    this.impliesDirectionIndicator = SVG.createText();
    this.impliesDirectionIndicator.setClass(CSSClass.IMPLIES_DIRECTION_INDICATOR);
    this.getElement().appendChild(this.impliesDirectionIndicator);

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

  setWidth (value) {
    if (typeof value !== 'number') {
      throw new TypeError("Argument 'value' must be of type 'number'");
    }

    this.width = Math.max(IcicleFeatureNode.MINIMAL_WIDTH, value);
  }

  setCSSClass (cssClass) {
    super.setCSSClass(cssClass);

    if (this.getCSSClass() === CSSClass.IMPLIES) {
      this._showImpliesDirectionIndicator();
    } else {
      this._hideImpliesDirectionIndicator();
    }
  }

  _showImpliesDirectionIndicator () {
    if (this.impliesDirectionIndicator) {
      this.impliesDirectionIndicator.show();
    }
  }

  _hideImpliesDirectionIndicator () {
    if (this.impliesDirectionIndicator) {
      this.impliesDirectionIndicator.hide();
    }
  }

  render () {
    const NAME_LABEL_PADDING = 5;
    const OPTIONAL_INDICATOR_RADIUS = 5;
    const INDICATOR_MARGIN = 2;
    const IMPLIES_DIRECTION_INDICATOR_MARGIN = 3;

    super.render();

    this.background.setX(this.x);
    this.background.setY(this.y);
    this.background.setWidth(this.width);
    this.background.setHeight(this.height);

    this.deadIndicator.setX1(this.x + this.width);
    this.deadIndicator.setY1(this.y);
    this.deadIndicator.setX2(this.x);
    this.deadIndicator.setY2(this.y + this.height);

    this.nameLabel.textContent = this.getNameText();
    this.nameLabel.truncate(this.width - (2 * NAME_LABEL_PADDING));
    this.nameLabel.setX(this.x + (this.width / 2));
    this.nameLabel.setY(this.y + (this.height / 2));

    this.optionalIndicator.setRadius(OPTIONAL_INDICATOR_RADIUS);
    this.optionalIndicator.setCX(this.x + (2 * INDICATOR_MARGIN) + OPTIONAL_INDICATOR_RADIUS);
    this.optionalIndicator.setCY(this.y + (2 * INDICATOR_MARGIN) + OPTIONAL_INDICATOR_RADIUS);

    this.typeIndicator.setX1(this.x + INDICATOR_MARGIN);
    this.typeIndicator.setY1(this.y + this.height - (2 * INDICATOR_MARGIN));
    this.typeIndicator.setX2(this.x + this.width - INDICATOR_MARGIN);
    this.typeIndicator.setY2(this.y + this.height - (2 * INDICATOR_MARGIN));

    this.cardinalitiesLabel.setX(this.x + INDICATOR_MARGIN);
    this.cardinalitiesLabel.setY(this.y + this.height - (4 * INDICATOR_MARGIN));

    this.impliesDirectionIndicator.setX(this.x + this.width - IMPLIES_DIRECTION_INDICATOR_MARGIN - this.impliesDirectionIndicator.getWidth());
    this.impliesDirectionIndicator.setY(this.y - IMPLIES_DIRECTION_INDICATOR_MARGIN);

    const subtreeIndicatorWidth = IcicleFeatureNode.MINIMAL_WIDTH / 4;
    const subtreeIndicatorHeight = subtreeIndicatorWidth * SVG.GOLDEN_RATIO;

    this._setSubtreeIndicator(this.subtreeExcludeIndicator, this.x + (this.width / 2) - subtreeIndicatorWidth, this.y + this.height, subtreeIndicatorWidth, subtreeIndicatorHeight);
    this._setSubtreeIndicator(this.subtreeImpliesIndicator, this.x + (this.width / 2), this.y + this.height, subtreeIndicatorWidth, subtreeIndicatorHeight);
    this._setSubtreeIndicator(this.subtreeClosureIndicator, this.x + ((this.width - subtreeIndicatorWidth) / 2), this.y + this.height, subtreeIndicatorWidth, subtreeIndicatorHeight);
    this._hideSubtreeIndicators();
  }

  _setSubtreeIndicator (triangle, x, y, width, height) {
    triangle.setPoints(x, y, x + (width / 2), y + height, x + width, y);
  }

  _hideSubtreeIndicators () {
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

    if (this.getView().getConstraintDisplay() === ConstraintDisplay.SELECTIVE) {
      this.getView().showConstraints(this);
    } else if (this.getView().getConstraintDisplay() === ConstraintDisplay.TRANSITIVE) {
      this.getView().showTransitiveClosure(this);
    }
  }

  _onMouseOut () {
    super._onMouseOut();

    if (this.getView().getConstraintDisplay() === ConstraintDisplay.SELECTIVE) {
      this.getView().hideConstraints(this);
    } else if (this.getView().getConstraintDisplay() === ConstraintDisplay.TRANSITIVE) {
      this.getView().hideTransitiveClosure(this);
    }
  }
}

IcicleFeatureNode.MINIMAL_WIDTH = 85;

module.exports = IcicleFeatureNode;
