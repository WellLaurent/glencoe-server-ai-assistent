const ConstraintDisplay = require('../ConstraintDisplay');
const CSSClass = require('../CSSClass');
const FeatureType = require('../../model/FeatureType');
const Point = require('../Point');
const SVG = require('../../dom/SVG');
const TreeFeatureNode = require('./TreeFeatureNode');
const View = require('../View');

const LEVEL_DISTANCE = 100;
const OPTIONAL_INDICATOR_RADIUS = 3;
const EDGE_OFFSET = OPTIONAL_INDICATOR_RADIUS;
const ARROW_HEAD_HEIGHT = 9;
const ARROW_HEAD_WIDTH = ARROW_HEAD_HEIGHT / SVG.GOLDEN_RATIO;

class TreeView extends View {
  constructor () {
    super();

    this.svgElement = null;
  }

  getName () {
    return 'Tree';
  }

  getSupportedConstraintDisplayTypes () {
    return [ConstraintDisplay.ALL, ConstraintDisplay.SELECTIVE, ConstraintDisplay.TRANSITIVE, ConstraintDisplay.NONE];
  }

  render (featureModel, constraintDisplay, viewState) {
    super.render(featureModel, constraintDisplay, viewState);

    this.edgeStart = new Map();
    this.edgeEnd = new Map();

    this.svgElement = SVG.createSVG();
    this.svgElement.classList.add(this.getName());
    this.getElement().appendChild(this.svgElement);

    this.nodesGroup = SVG.createGroup();
    this.nodesGroup.setClass('nodes');
    this.svgElement.appendChild(this.nodesGroup);

    const rootFeatureNode = this._addFeatureNodes(featureModel.getRoot());
    this._initNodes(rootFeatureNode);
    this._firstWalk(rootFeatureNode);
    this._secondWalk(rootFeatureNode);

    this.constraintsGroup = SVG.createGroup();
    this.constraintsGroup.setClass('constraints');
    this.svgElement.insertBefore(this.constraintsGroup, this.nodesGroup);

    this.edgesGroup = SVG.createGroup();
    this.edgesGroup.setClass('edges');
    this.svgElement.insertBefore(this.edgesGroup, this.nodesGroup);
    this._addEdges(rootFeatureNode);

    this.typeIndicatorsGroup = SVG.createGroup();
    this.typeIndicatorsGroup.setClass('typeIndicators');
    this.svgElement.insertBefore(this.typeIndicatorsGroup, this.nodesGroup);
    this._addTypeIndicators(rootFeatureNode);

    // store offset of nodes group
    const nodesGroupBoundingBox = this.nodesGroup.getBBox();
    this._offsetX = nodesGroupBoundingBox.x;
    this._offsetY = nodesGroupBoundingBox.y;

    // apply negative offset to all groups
    for (const group of Array.from(this.svgElement.childNodes)) {
      group.setAttribute('transform', `translate(${-this._offsetX}, ${-this._offsetY})`);
    }

    if (constraintDisplay === ConstraintDisplay.ALL) {
      this.showAllConstraintEdges();
    }

    // set rendered size
    this.svgElement.setWidth(this.svgElement.getRenderedWidth());
    this.svgElement.setHeight(this.svgElement.getRenderedHeight() + LEVEL_DISTANCE);
  }

  _addFeatureNodes (feature, parentNode = null, childIndex = 0) {
    const featureNode = new TreeFeatureNode(this, feature, parentNode, childIndex);
    this.nodesGroup.appendChild(featureNode.getElement());
    featureNode.render(); // render first time in order to allow size calculations

    if (!this.getState().isFolded(feature)) {
      for (let i = 0, n = feature.getChildCount(); i < n; i++) {
        this._addFeatureNodes(feature.getChild(i), featureNode, i);
      }
    }

    return featureNode;
  }

  _initNodes (featureNode) {
    featureNode.setMod(0);
    featureNode.setThread(null);
    featureNode.setPrelim(0);
    featureNode.setAncestor(featureNode);
    featureNode.setChange(0);
    featureNode.setShift(0);

    for (const childNode of featureNode.getChildNodes()) {
      this._initNodes(childNode);
    }
  }

  _firstWalk (featureNode) {
    if (!featureNode.hasChildren()) {
      if (featureNode.getChildIndex() > 0) {
        featureNode.setPrelim(featureNode.getParentNode().getChildNode(featureNode.getChildIndex() - 1).getPrelim() + this._getDistance(featureNode, featureNode.getParentNode().getChildNode(featureNode.getChildIndex() - 1)));
      } else {
        featureNode.setPrelim(0);
      }
    } else {
      let defaultAncestor = featureNode.getChildNode(0);
      for (const childNode of featureNode.getChildNodes()) {
        this._firstWalk(childNode);
        defaultAncestor = this._apportion(childNode, defaultAncestor);
      }

      this._executeShifts(featureNode);

      const midpoint = (featureNode.getChildNode(0).getPrelim() + featureNode.getChildNode(featureNode.getChildCount() - 1).getPrelim()) / 2;
      if (featureNode.getChildIndex() > 0) {
        featureNode.setPrelim(featureNode.getParentNode().getChildNode(featureNode.getChildIndex() - 1).getPrelim() + this._getDistance(featureNode, featureNode.getParentNode().getChildNode(featureNode.getChildIndex() - 1)));
        featureNode.setMod(featureNode.getPrelim() - midpoint);
      } else {
        featureNode.setPrelim(midpoint);
      }
    }
  }

  _apportion (featureNode, defaultAncestor) {
    const DISTANCE = 15;

    if (featureNode.getChildIndex() > 0) {
      let vinsideright = featureNode;
      let voutsideright = featureNode;
      let vinsideleft;
      let voutsideleft;
      vinsideleft = featureNode.getParentNode().getChildNode(featureNode.getChildIndex() - 1);
      voutsideleft = vinsideright.getParentNode().getChildNode(0);
      let sumiright = vinsideright.getMod();
      let sumoright = voutsideright.getMod();
      let sumileft = vinsideleft.getMod();
      let sumoleft = voutsideleft.getMod();

      while (this._nextRight(vinsideleft) && this._nextLeft(vinsideright)) {
        vinsideleft = this._nextRight(vinsideleft);
        vinsideright = this._nextLeft(vinsideright);
        voutsideleft = this._nextLeft(voutsideleft);
        voutsideright = this._nextRight(voutsideright);
        voutsideright.setAncestor(featureNode);
        const shift = (vinsideleft.getPrelim() + sumileft) - (vinsideright.getPrelim() + sumiright) + this._getDistance(vinsideleft, vinsideright) + DISTANCE;
        if (shift > 0) {
          this._moveSubtree(this._ancestor(vinsideleft, featureNode, defaultAncestor), featureNode, shift);
          sumiright += shift;
          sumoright += shift;
        }

        sumileft += vinsideleft.getMod();
        sumiright += vinsideright.getMod();
        sumoleft += voutsideleft.getMod();
        sumoright += voutsideright.getMod();
      }

      if (this._nextRight(vinsideleft) && this._nextRight(voutsideright) === null) {
        voutsideright.setThread(this._nextRight(vinsideleft));
        voutsideright.setMod(voutsideright.getMod() + sumileft - sumoright);
      }
      if (this._nextLeft(vinsideright) && this._nextLeft(voutsideleft) === null) {
        voutsideleft.setThread(this._nextLeft(vinsideright));
        voutsideleft.setMod(voutsideleft.getMod() + sumiright - sumoleft);
        defaultAncestor = featureNode;
      }
    }
    return defaultAncestor;
  }

  _nextLeft (featureNode) {
    return featureNode.hasChildren() ? featureNode.getChildNode(0) : featureNode.getThread();
  }

  _nextRight (featureNode) {
    return featureNode.hasChildren() ? featureNode.getChildNode(featureNode.getChildCount() - 1) : featureNode.getThread();
  }

  _getDistance (v, w) {
    const NODE_GAP = 15;

    return ((v.getWidth() + w.getWidth()) / 2) + NODE_GAP;
  }

  _moveSubtree (winside, woutside, shift) {
    const subtrees = woutside.getChildIndex() - winside.getChildIndex();

    woutside.setChange(woutside.getChange() - (shift / subtrees));
    woutside.setShift(woutside.getShift() + shift);
    winside.setChange(winside.getChange() + (shift / subtrees));
    woutside.setPrelim(woutside.getPrelim() + shift);
    woutside.setMod(woutside.getMod() + shift);
  }

  _ancestor (vinsideleft, featureNode, defaultAncestor) {
    return vinsideleft.getAncestor().getParentNode() === featureNode.getParentNode() ? vinsideleft.getAncestor() : defaultAncestor;
  }

  _executeShifts (featureNode) {
    let shift = featureNode.getWidth();
    let change = 0;
    for (let i = featureNode.getChildCount() - 1; i >= 0; i--) {
      const w = featureNode.getChildNode(i);
      w.setPrelim(w.getPrelim() + shift);
      w.setMod(w.getMod() + shift);
      change += w.getChange();
      shift = shift + w.getShift() + change;
    }
  }

  _secondWalk (featureNode, m = 0, depth = 0) {
    featureNode.setX(featureNode.getPrelim() + m - (featureNode.getWidth() / 2));
    featureNode.setY((depth * LEVEL_DISTANCE) + (featureNode.getHeight() / 2));
    featureNode.render(); // render on final position

    for (const childNode of featureNode.getChildNodes()) {
      this._secondWalk(childNode, m + featureNode.getMod(), depth + 1);

      this.edgeStart.set(childNode, this._getEdgeToParentStartPoint(childNode));
      this.edgeEnd.set(childNode, this._getEdgeToParentEndPoint(childNode));
    }
  }

  _getEdgeToParentStartPoint (featureNode) {
    return new Point(featureNode.getX() + (featureNode.getWidth() / 2), featureNode.getY() + (featureNode.getFeature().isOptional() ? -OPTIONAL_INDICATOR_RADIUS : EDGE_OFFSET));
  }

  _getEdgeToParentEndPoint (featureNode) {
    return new Point(featureNode.getParentNode().getX() + (featureNode.getParentNode().getWidth() / 2), featureNode.getParentNode().getY() + featureNode.getParentNode().getHeight() - EDGE_OFFSET);
  }

  _addEdges (featureNode) {
    if (featureNode.getParentNode()) {
      const edge = SVG.createGroup();

      if (featureNode.getFeature().isOptional()) {
        edge.classList.add(CSSClass.OPTIONAL);
      }
      if (featureNode.getFeature().isFalseOptional()) {
        edge.classList.add(CSSClass.FALSE_OPTIONAL);
      }

      // edge from this node to its parent
      const startPoint = this.edgeStart.get(featureNode);
      const endPoint = this.edgeEnd.get(featureNode);
      edge.appendChild(SVG.createLine(startPoint.getX(), startPoint.getY(), endPoint.getX(), endPoint.getY()));

      // optional indicator
      const optionalIndicator = SVG.createCircle(startPoint.getX(), startPoint.getY(), OPTIONAL_INDICATOR_RADIUS);
      optionalIndicator.setClass(CSSClass.OPTIONAL_INDICATOR);
      edge.appendChild(optionalIndicator);

      this.edgesGroup.appendChild(edge);
    }

    for (const childNode of featureNode.getChildNodes()) {
      this._addEdges(childNode);
    }
  }

  _addTypeIndicators (featureNode) {
    const GROUP_TYPE_INDICATOR_RADIUS = 40;
    const CARDINALITIES_LABEL_MARGIN = 25;

    if (featureNode.hasChildren()) {
      const typeIndicator = SVG.createGroup();

      // sectors
      if (featureNode.getFeature().getType() === FeatureType.XOR || featureNode.getFeature().getType() === FeatureType.OR || featureNode.getFeature().getType() === FeatureType.GENOR) {
        const sectorPosition = new Point(this._getEdgeToParentStartPoint(featureNode).getX(), this._getEdgeToParentEndPoint(featureNode.getChildNode(0)).getY());
        const angleBetweenFirstAndLastChild = this._calcAngleBetweenNodes(featureNode.getChildNode(0), featureNode.getChildNode(featureNode.getChildCount() - 1));
        const angleOfFirstChild = this._calcAngle(featureNode.getChildNode(featureNode.getChildCount() - 1));
        const sector = this._createCircleSector(sectorPosition.getX(), sectorPosition.getY(), GROUP_TYPE_INDICATOR_RADIUS, angleBetweenFirstAndLastChild, angleOfFirstChild, featureNode.getFeature().getType() !== FeatureType.XOR);
        typeIndicator.appendChild(sector);
      }

      // cardinalities label
      if ((featureNode.getFeature().getType() === FeatureType.OR || featureNode.getFeature().getType() === FeatureType.GENOR) && featureNode.getFeature().getChildCount() > 1) {
        const cardinalitiesLabel = this._createCardinalitiesLabel(featureNode.getX() + (featureNode.getWidth() / 2), featureNode.getY() + featureNode.getHeight() + CARDINALITIES_LABEL_MARGIN, featureNode.getCardinalitiesText());
        typeIndicator.appendChild(cardinalitiesLabel);
      }

      if (Array.from(typeIndicator.childNodes).length) {
        this.typeIndicatorsGroup.appendChild(typeIndicator);
      }
    }

    for (const childNode of featureNode.getChildNodes()) {
      this._addTypeIndicators(childNode);
    }
  }

  _calcAngleBetweenNodes (featureNode1, featureNode2) {
    return Math.abs(this._calcAngle(featureNode1) - this._calcAngle(featureNode2));
  }

  _calcAngle (featureNode) {
    const startPoint = this.edgeStart.get(featureNode);
    const endPoint = this.edgeEnd.get(featureNode);
    return Math.atan((endPoint.getX() - startPoint.getX()) / (startPoint.getY() - endPoint.getY()));
  }

  _createCircleSector (x, y, radius, angle, offset, filled) {
    const circleSector = SVG.createCircleSector(x, y, radius, angle, offset);
    circleSector.setClass('circleSector');
    if (filled) {
      circleSector.classList.add('filled');
    }
    return circleSector;
  }

  _createCardinalitiesLabel (x, y, textContent) {
    const text = SVG.createText();
    text.setClass(CSSClass.CARDINALITIES_LABEL);
    text.textContent = textContent;
    text.setX(x);
    text.setY(y);
    return text;
  }

  showAllConstraintEdges () {
    this._removeAllConstraintEdges();
    this._showAllImpliesConstraintEdges();
    this._showAllExcludesConstraintEdges();
  }

  _removeAllConstraintEdges () {
    this.constraintsGroup.removeChildNodes();
  }

  _showAllImpliesConstraintEdges () {
    let leftFeature = null;
    let rightFeature = null;

    let leftFeatureNode = null;
    let rightFeatureNode = null;

    for (const impliesConstraint of this.getFeatureModel().getImpliesConstraints()) {
      leftFeature = impliesConstraint.getTerm().getLeftOperand().getFeature();
      rightFeature = impliesConstraint.getTerm().getRightOperand().getFeature();

      leftFeatureNode = this.getFeatureNode(leftFeature);
      rightFeatureNode = this.getFeatureNode(rightFeature);

      if (!leftFeatureNode) {
        this.getFeatureNode(this.getState().getFoldedAncestor(leftFeature)).showSubtreeImpliesIndicator();
        continue;
      }
      if (!rightFeatureNode) {
        this.getFeatureNode(this.getState().getFoldedAncestor(rightFeature)).showSubtreeImpliesIndicator();
        continue;
      }

      this._showImpliesConstraintEdge(leftFeatureNode, rightFeatureNode);
    }
  }

  _showAllExcludesConstraintEdges () {
    let leftFeature = null;
    let rightFeature = null;

    let leftFeatureNode = null;
    let rightFeatureNode = null;

    for (const excludeConstraint of this.getFeatureModel().getExcludesConstraints()) {
      leftFeature = excludeConstraint.getTerm().getLeftOperand().getFeature();
      rightFeature = excludeConstraint.getTerm().getRightOperand().getFeature();

      leftFeatureNode = this.getFeatureNode(leftFeature);
      rightFeatureNode = this.getFeatureNode(rightFeature);

      if (!leftFeatureNode) {
        this.getFeatureNode(this.getState().getFoldedAncestor(leftFeature)).showSubtreeExcludesIndicator();
        continue;
      }
      if (!rightFeatureNode) {
        this.getFeatureNode(this.getState().getFoldedAncestor(rightFeature)).showSubtreeExcludesIndicator();
        continue;
      }

      this._showExcludesConstraintEdge(leftFeatureNode, rightFeatureNode);
    }
  }

  showConstraints (featureNode) {
    this._showImpliesConstraints(featureNode);
    this._showExcludesConstraints(featureNode);
  }

  _showImpliesConstraints (featureNode) {
    for (const feature of this.getSimpleConstraints().getImpliedFeatures(featureNode.getFeature())) {
      const impliedFeatureNode = this.getFeatureNode(feature);
      if (impliedFeatureNode) {
        impliedFeatureNode.setCSSClass(CSSClass.IMPLIES);
        if (this.getConstraintDisplay() === ConstraintDisplay.SELECTIVE) {
          this._showImpliesConstraintEdge(featureNode, impliedFeatureNode);
        }
      } else {
        this.getFeatureNode(this.getState().getFoldedAncestor(feature)).showSubtreeImpliesIndicator();
      }
    }

    for (const feature of this.getSimpleConstraints().getImplyingFeatures(featureNode.getFeature())) {
      const implyingFeatureNode = this.getFeatureNode(feature);
      if (implyingFeatureNode) {
        implyingFeatureNode.setCSSClass(CSSClass.IMPLIES);
        if (this.getConstraintDisplay() === ConstraintDisplay.SELECTIVE) {
          this._showImpliesConstraintEdge(implyingFeatureNode, featureNode);
        }
      } else {
        this.getFeatureNode(this.getState().getFoldedAncestor(feature)).showSubtreeImpliesIndicator();
      }
    }
  }

  _showImpliesConstraintEdge (leftFeatureNode, rightFeatureNode) {
    this._showConstraintEdge(leftFeatureNode, rightFeatureNode, CSSClass.IMPLIES, true);
  }

  _showExcludesConstraints (featureNode) {
    for (const feature of this.getSimpleConstraints().getExcludedFeatures(featureNode.getFeature())) {
      const excludedFeatureNode = this.getFeatureNode(feature);
      if (excludedFeatureNode) {
        excludedFeatureNode.setCSSClass(CSSClass.EXCLUDES);
        if (this.getConstraintDisplay() === ConstraintDisplay.SELECTIVE) {
          this._showExcludesConstraintEdge(featureNode, excludedFeatureNode);
        }
      } else {
        this.getFeatureNode(this.getState().getFoldedAncestor(feature)).showSubtreeExcludesIndicator();
      }
    }
  }

  _showExcludesConstraintEdge (leftFeatureNode, rightFeatureNode) {
    this._showConstraintEdge(leftFeatureNode, rightFeatureNode, CSSClass.EXCLUDES, false);
  }

  showTransitiveClosure (featureNode) {
    for (const feature of this.getTransitiveClosures().getFeatures(featureNode.getFeature())) {
      const transitiveFeatureNode = this.getFeatureNode(feature);
      if (transitiveFeatureNode) {
        transitiveFeatureNode.setCSSClass(CSSClass.CLOSURE);
      } else {
        this.getFeatureNode(this.getState().getFoldedAncestor(feature)).showSubtreeClosureIndicator();
      }
    }

    for (const constraint of this.getTransitiveClosures().getConstraints(featureNode.getFeature())) {
      if (constraint.isSimpleConstraint()) {
        const leftFeature = constraint.getTerm().getLeftOperand().getFeature();
        const rightFeature = constraint.getTerm().getRightOperand().getFeature();

        const leftFeatureNode = this.getFeatureNode(leftFeature);
        const rightFeatureNode = this.getFeatureNode(rightFeature);

        if (leftFeatureNode && rightFeatureNode) {
          this._showTransitiveClosureConstraintEdge(leftFeatureNode, rightFeatureNode);
        }
      }
    }
  }

  _showTransitiveClosureConstraintEdge (leftFeatureNode, rightFeatureNode) {
    this._showConstraintEdge(leftFeatureNode, rightFeatureNode, CSSClass.CLOSURE, false);
  }

  _showConstraintEdge (leftFeatureNode, rightFeatureNode, cssClass, drawArrowHead) {
    const SHORT_LINK_MAX_DELTA_X = 75;

    const leftX = leftFeatureNode.getX();
    const leftY = leftFeatureNode.getY();
    const leftW = leftFeatureNode.getWidth();
    const leftH = leftFeatureNode.getHeight();
    const leftDepth = leftFeatureNode.getFeature().getDepth();

    const rightX = rightFeatureNode.getX();
    const rightY = rightFeatureNode.getY();
    const rightW = rightFeatureNode.getWidth();
    const rightH = rightFeatureNode.getHeight();
    const rightDepth = rightFeatureNode.getFeature().getDepth();

    const { startX, endX, startY, endY, arrowHeadTipY } = this._calculateConstraintEdgeEndPoints(leftX, leftY, leftW, leftH, leftDepth, rightX, rightY, rightW, rightH, rightDepth, drawArrowHead);
    const { controlStartX, controlStartY, controlEndX, controlEndY, deltaDepth } = this._calculateConstraintEdgeControlPoints(startX, endX, startY, endY, leftDepth, rightDepth);

    const constraint = SVG.createGroup();
    constraint.classList.add(CSSClass.CONSTRAINT, cssClass);

    let link = null;

    if (deltaDepth > 0 && Math.abs(endX - startX) < SHORT_LINK_MAX_DELTA_X) {
      // simpler curve for short horizontal distances
      link = SVG.createQuadraticCurve(startX, startY, Math.min(startX, endX) + (SHORT_LINK_MAX_DELTA_X / 2), (startY + endY) / 2, endX, endY);
    } else {
      link = SVG.createCubicCurve(startX, startY, controlStartX, controlStartY, controlEndX, controlEndY, endX, endY);
    }

    constraint.appendChild(link);

    if (drawArrowHead) {
      constraint.appendChild(this._createConstraintEdgeArrowHead(endX, arrowHeadTipY, rightDepth > leftDepth));
    }

    this.constraintsGroup.appendChild(constraint);
  }

  _calculateConstraintEdgeEndPoints (leftX, leftY, leftW, leftH, leftDepth, rightX, rightY, rightW, rightH, rightDepth, drawArrowHead) {
    const startX = leftX + (drawArrowHead ? ARROW_HEAD_WIDTH : (leftW / 2));
    const endX = rightX + rightW - (drawArrowHead ? ARROW_HEAD_WIDTH : (rightW / 2));

    let startY;
    let endY;

    let arrowHeadTipY;

    if (leftDepth < rightDepth) {
      startY = leftY + leftH;
      endY = rightY;

      if (drawArrowHead) {
        arrowHeadTipY = endY;
        endY -= ARROW_HEAD_HEIGHT;
      }
    } else if (leftDepth > rightDepth) {
      startY = leftY;
      endY = rightY + rightH;

      if (drawArrowHead) {
        arrowHeadTipY = endY;
        endY += ARROW_HEAD_HEIGHT;
      }
    } else {
      startY = leftY + leftH;
      endY = rightY + rightH;

      if (drawArrowHead) {
        arrowHeadTipY = endY;
        endY += ARROW_HEAD_HEIGHT;
      }
    }

    return { startX, endX, startY, endY, arrowHeadTipY };
  }

  _calculateConstraintEdgeControlPoints (startX, endX, startY, endY, leftDepth, rightDepth) {
    const SAME_DEPTH_LINK_DELTA_Y = LEVEL_DISTANCE / 2;
    const DIFFERENT_DEPTH_LINK_DELTA_Y_1 = LEVEL_DISTANCE / 3;
    const DIFFERENT_DEPTH_LINK_DELTA_Y_2 = DIFFERENT_DEPTH_LINK_DELTA_Y_1 / 2;
    const CURVE_STEEPNESS = 10;

    let controlStartX;
    let controlStartY;

    let controlEndX;
    let controlEndY;

    const deltaDepth = Math.abs(leftDepth - rightDepth);

    if (deltaDepth === 0) {
      // tight curve below level
      controlStartY = startY + SAME_DEPTH_LINK_DELTA_Y;
      controlEndY = endY + SAME_DEPTH_LINK_DELTA_Y;
    } else if (deltaDepth === 1) {
      // s-curve between two adjacent levels with middle part tending towards the lower level
      if (leftDepth < rightDepth) {
        controlStartY = endY + DIFFERENT_DEPTH_LINK_DELTA_Y_1;
        controlEndY = startY + DIFFERENT_DEPTH_LINK_DELTA_Y_2;
      } else {
        controlStartY = endY + DIFFERENT_DEPTH_LINK_DELTA_Y_2;
        controlEndY = startY + DIFFERENT_DEPTH_LINK_DELTA_Y_1;
      }
    } else {
      // s-curve between two distant levels with middle part tending towards the upper level
      if (leftDepth < rightDepth) {
        controlStartY = endY - (deltaDepth * DIFFERENT_DEPTH_LINK_DELTA_Y_1);
        controlEndY = startY - (deltaDepth * DIFFERENT_DEPTH_LINK_DELTA_Y_2);
      } else {
        controlStartY = endY - (deltaDepth * DIFFERENT_DEPTH_LINK_DELTA_Y_2);
        controlEndY = startY - (deltaDepth * DIFFERENT_DEPTH_LINK_DELTA_Y_1);
      }
    }
    if (startX === endX) {
      controlStartX = startX;
      controlEndX = endX;
    } else {
      const controlPointsDeltaX = (endX - startX) / CURVE_STEEPNESS;
      controlStartX = startX + controlPointsDeltaX;
      controlEndX = endX - controlPointsDeltaX;
    }

    return { controlStartX, controlStartY, controlEndX, controlEndY, deltaDepth };
  }

  _createConstraintEdgeArrowHead (tipX, tipY, tipDown) {
    const ARROW_HEAD_HALF_WIDTH = ARROW_HEAD_WIDTH / 2;

    return SVG.createTriangle(tipX, tipY, tipX + ARROW_HEAD_HALF_WIDTH, tipY + ((tipDown ? -1 : 1) * ARROW_HEAD_HEIGHT), tipX - ARROW_HEAD_HALF_WIDTH, tipY + ((tipDown ? -1 : 1) * ARROW_HEAD_HEIGHT));
  }

  hideAllConstraints () {
    this._removeAllConstraintEdges();

    for (const featureNode of this.getFeatureNodes().values()) {
      if (featureNode) {
        featureNode.setCSSClass(CSSClass.DEFAULT);
        featureNode.hideSubtreeIndicators();
      }
    }
  }

  getCenter (feature) {
    let result = super.getCenter(feature);
    if (result) {
      result = new Point(result.getX() - this._offsetX, result.getY() - this._offsetY);
    }
    return result;
  }
}

module.exports = TreeView;
