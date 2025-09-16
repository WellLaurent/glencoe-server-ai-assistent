const CircleFeatureNode = require('./CircleFeatureNode');
const Common = require('../../Common');
const ConstraintDisplay = require('../ConstraintDisplay');
const CSSClass = require('../CSSClass');
const Point = require('../Point');
const SVG = require('../../dom/SVG');
const View = require('../View');

class CircleView extends View {
  constructor () {
    super();

    this.svgElement = null;
  }

  getName () {
    return 'Circle';
  }

  getSupportedConstraintDisplayTypes () {
    return [ConstraintDisplay.ALL, ConstraintDisplay.SELECTIVE, ConstraintDisplay.TRANSITIVE, ConstraintDisplay.NONE];
  }

  render (featureModel, constraintDisplay, viewState) {
    const MINIMAL_CIRCUMFERENCE = 150;
    const NODE_GAP = 10;
    const SIZE_CORRECTION = 50;

    super.render(featureModel, constraintDisplay, viewState);

    this.svgElement = SVG.createSVG();
    this.svgElement.classList.add(this.getName());
    this.getElement().appendChild(this.svgElement);

    this.nodesGroup = SVG.createGroup();
    this.nodesGroup.setClass('nodes');
    this.svgElement.appendChild(this.nodesGroup);

    this.featureNodesInOrder = new Set();
    this.anchorPoints = new Map();

    this._createFeatureNodes(featureModel.getRoot());

    this.circumference = Math.max(MINIMAL_CIRCUMFERENCE, this.featureNodesInOrder.size * (this.nodeHeight + NODE_GAP));
    this.radius = this.circumference / (Math.PI * 2);

    this.circleGroup = SVG.createGroup();
    this.circleGroup.setClass('circle');
    this.svgElement.insertBefore(this.circleGroup, this.nodesGroup);

    this._createCircle();

    this.constraintsGroup = SVG.createGroup();
    this.constraintsGroup.setClass('constraints');
    this.svgElement.insertBefore(this.constraintsGroup, this.nodesGroup);

    this._applyLayout();

    // store offset
    const boundingBox = this.svgElement.getBBox();
    this._offsetX = boundingBox.x - (SIZE_CORRECTION / 2);
    this._offsetY = boundingBox.y - (SIZE_CORRECTION / 2);

    // apply negative offset to all groups
    for (const group of Array.from(this.svgElement.childNodes)) {
      group.setAttribute('transform', `translate(${-this._offsetX}, ${-this._offsetY})`);
    }

    if (constraintDisplay === ConstraintDisplay.ALL) {
      this.showAllConstraintEdges();
    }

    // set rendered size
    this.svgElement.setWidth(this.svgElement.getRenderedWidth() + SIZE_CORRECTION);
    this.svgElement.setHeight(this.svgElement.getRenderedHeight() + SIZE_CORRECTION);
  }

  _createFeatureNodes (feature, parentNode = null, childIndex = 0, visible = true) {
    const featureNode = new CircleFeatureNode(this, feature, parentNode, childIndex);
    featureNode.setIsVisible(visible);
    if (!visible) {
      featureNode.getElement().hide();
    }
    this.nodesGroup.appendChild(featureNode.getElement());
    featureNode.render(); // render first time in order to allow size calculations

    if (!this.featureNodesInOrder.size) {
      this.nodeHeight = featureNode.getHeight();
    }

    this.featureNodesInOrder.add(featureNode);

    for (let i = 0, n = feature.getChildCount(); i < n; i++) {
      this._createFeatureNodes(feature.getChild(i), featureNode, i, visible && !this.getState().isFolded(feature));
    }

    return featureNode;
  }

  _applyLayout () {
    const halfNodeAngle = (0.5 * (this.nodeHeight / this.circumference)) * 360;

    let i = 0;
    for (const featureNode of this.featureNodesInOrder) {
      const angle = i++ * 360 / this.featureNodesInOrder.size; // root feature is at 3 o'clock
      featureNode.setRotation(angle);

      featureNode.setSemiCircle((angle + 90) % 360 <= 180 ? CircleFeatureNode.RIGHT : CircleFeatureNode.LEFT);

      const angleInRad = Common.degToRad(angle);
      this.anchorPoints.set(featureNode.getFeature().getId(), new Point((this.radius * Math.cos(angleInRad)), (this.radius * Math.sin(angleInRad))));

      featureNode.setX((this.radius * Math.cos(Common.degToRad(angle - halfNodeAngle))));
      featureNode.setY((this.radius * Math.sin(Common.degToRad(angle - halfNodeAngle))));

      featureNode.render(); // render second time on final position
    }
  }

  _createCircle () {
    const CIRCLE_MARGIN = 10;

    const circle = SVG.createCircle(0, 0, Math.max(0, this.radius - CIRCLE_MARGIN));
    this.circleGroup.appendChild(circle);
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

      if (!leftFeatureNode.isVisible()) {
        this.getFeatureNode(this.getState().getFoldedAncestor(leftFeature)).showSubtreeImpliesIndicator();
        continue;
      }
      if (!rightFeatureNode.isVisible()) {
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

      if (!leftFeatureNode.isVisible()) {
        this.getFeatureNode(this.getState().getFoldedAncestor(leftFeature)).showSubtreeExcludesIndicator();
        continue;
      }
      if (!rightFeatureNode.isVisible()) {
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
      if (impliedFeatureNode.isVisible()) {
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
      if (implyingFeatureNode.isVisible()) {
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
      if (excludedFeatureNode.isVisible()) {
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
      if (transitiveFeatureNode.isVisible()) {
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

        if (leftFeatureNode.isVisible() && rightFeatureNode.isVisible()) {
          this._showTransitiveClosureConstraintEdge(leftFeatureNode, rightFeatureNode);
        }
      }
    }
  }

  _showTransitiveClosureConstraintEdge (leftFeatureNode, rightFeatureNode) {
    this._showConstraintEdge(leftFeatureNode, rightFeatureNode, CSSClass.CLOSURE, false);
  }

  _showConstraintEdge (leftFeatureNode, rightFeatureNode, cssClass, drawArrowHead) {
    const constraint = SVG.createGroup();
    constraint.classList.add(CSSClass.CONSTRAINT, cssClass);

    const curve = SVG.createQuadraticCurve(this.anchorPoints.get(leftFeatureNode.getFeature().getId()).getX(), this.anchorPoints.get(leftFeatureNode.getFeature().getId()).getY(), 0, 0, this.anchorPoints.get(rightFeatureNode.getFeature().getId()).getX(), this.anchorPoints.get(rightFeatureNode.getFeature().getId()).getY());
    constraint.appendChild(curve);

    if (drawArrowHead) {
      constraint.appendChild(this._createConstraintEdgeArrowHead(this.anchorPoints.get(rightFeatureNode.getFeature().getId()).getX(), this.anchorPoints.get(rightFeatureNode.getFeature().getId()).getY(), false, rightFeatureNode.getRotation() + 90));
    }

    this.constraintsGroup.appendChild(constraint);
  }

  _createConstraintEdgeArrowHead (tipX, tipY, tipDown, rotation) {
    const HEAD_WIDTH = 15;
    const HEAD_HEIGHT = HEAD_WIDTH * SVG.GOLDEN_RATIO;

    const arrowHead = SVG.createTriangle(0, 0, HEAD_WIDTH / 2, (tipDown ? -1 : 1) * HEAD_HEIGHT, -(HEAD_WIDTH / 2), (tipDown ? -1 : 1) * HEAD_HEIGHT);
    arrowHead.setAttribute('transform', `translate(${tipX},${tipY}) rotate(${rotation})`);

    return arrowHead;
  }

  hideAllConstraints () {
    this._removeAllConstraintEdges();

    for (const featureNode of this.getFeatureNodes().values()) {
      if (featureNode.isVisible()) {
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

module.exports = CircleView;
