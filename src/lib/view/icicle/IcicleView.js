const ConstraintDisplay = require('../ConstraintDisplay');
const CSSClass = require('../CSSClass');
const IcicleFeatureNode = require('./IcicleFeatureNode');
const SVG = require('../../dom/SVG');
const View = require('../View');

const NODE_GAP = 2;

class IcicleView extends View {
  constructor () {
    super();

    this.svgElement = null;
  }

  getName () {
    return 'Icicle';
  }

  getSupportedConstraintDisplayTypes () {
    return [ConstraintDisplay.SELECTIVE, ConstraintDisplay.TRANSITIVE, ConstraintDisplay.NONE];
  }

  render (featureModel, constraintDisplay, viewState) {
    super.render(featureModel, constraintDisplay, viewState);

    this.svgElement = SVG.createSVG();
    this.svgElement.classList.add(this.getName());
    this.getElement().appendChild(this.svgElement);

    this.nodeGroup = SVG.createGroup();
    this.nodeGroup.setClass('nodes');
    this.svgElement.appendChild(this.nodeGroup);

    const rootFeatureNode = this._createFeatureNodes(featureModel.getRoot());
    this._firstWalk(rootFeatureNode);
    this._secondWalk(rootFeatureNode);

    // set rendered size
    this.svgElement.setWidth(this.svgElement.getRenderedWidth());
    this.svgElement.setHeight(this.svgElement.getRenderedHeight());
  }

  _createFeatureNodes (feature, parentNode = null, childIndex = 0) {
    const featureNode = new IcicleFeatureNode(this, feature, parentNode, childIndex);
    this.nodeGroup.appendChild(featureNode.getElement());

    if (!this.getState().isFolded(feature)) {
      for (let i = 0, n = feature.getChildCount(); i < n; i++) {
        this._createFeatureNodes(feature.getChild(i), featureNode, i);
      }
    }

    return featureNode;
  }

  // calculates the width of the view and of each node
  _firstWalk (featureNode) {
    if (featureNode.hasChildren()) {
      let subTreeWidth = 0;
      for (const childNode of featureNode.getChildNodes()) {
        this._firstWalk(childNode);
        subTreeWidth += childNode.getWidth();
      }
      featureNode.setWidth(subTreeWidth + ((featureNode.getChildCount() - 1) * NODE_GAP));
    }
  }

  // calculates and sets the position of each node
  _secondWalk (featureNode, indent = 0, depth = 0) {
    let sum = 0;
    for (const childNode of featureNode.getChildNodes()) {
      this._secondWalk(childNode, indent + sum, depth + 1);
      sum += (childNode.getWidth() + NODE_GAP);
    }
    featureNode.setX(indent);
    featureNode.setY(depth * (featureNode.getHeight() + NODE_GAP));
    featureNode.render(); // render on final position
  }

  showConstraints (featureNode) {
    this._showImpliesConstraints(featureNode);
    this._showExcludesConstraints(featureNode);
  }

  _showImpliesConstraints (featureNode) {
    for (const feature of this.getSimpleConstraints().getImpliedFeatures(featureNode.getFeature())) {
      const impliedFeatureNode = this.getFeatureNode(feature);
      if (impliedFeatureNode) {
        impliedFeatureNode.impliesDirectionIndicator.textContent = '←';
        impliedFeatureNode.setCSSClass(CSSClass.IMPLIES);
      } else {
        this.getFeatureNode(this.getState().getFoldedAncestor(feature)).showSubtreeImpliesIndicator();
      }
    }

    for (const feature of this.getSimpleConstraints().getImplyingFeatures(featureNode.getFeature())) {
      const implyingFeatureNode = this.getFeatureNode(feature);
      if (implyingFeatureNode) {
        implyingFeatureNode.impliesDirectionIndicator.textContent = '→';
        implyingFeatureNode.setCSSClass(CSSClass.IMPLIES);
      } else {
        this.getFeatureNode(this.getState().getFoldedAncestor(feature)).showSubtreeImpliesIndicator();
      }
    }
  }

  _showExcludesConstraints (featureNode) {
    for (const feature of this.getSimpleConstraints().getExcludedFeatures(featureNode.getFeature())) {
      const excludedFeatureNode = this.getFeatureNode(feature);
      if (excludedFeatureNode) {
        excludedFeatureNode.setCSSClass(CSSClass.EXCLUDES);
      } else {
        this.getFeatureNode(this.getState().getFoldedAncestor(feature)).showSubtreeExcludesIndicator();
      }
    }
  }

  hideConstraints (featureNode) {
    this._hideImpliesConstraints(featureNode);
    this._hideExcludesConstraints(featureNode);
  }

  _hideImpliesConstraints (featureNode) {
    for (const feature of this.getSimpleConstraints().getImpliedFeatures(featureNode.getFeature())) {
      const featureNode = this.getFeatureNode(feature);
      if (featureNode) {
        featureNode.setCSSClass(CSSClass.DEFAULT);
      } else {
        this.getFeatureNode(this.getState().getFoldedAncestor(feature)).hideSubtreeImpliesIndicator();
      }
    }

    for (const feature of this.getSimpleConstraints().getImplyingFeatures(featureNode.getFeature())) {
      const featureNode = this.getFeatureNode(feature);
      if (featureNode) {
        featureNode.setCSSClass(CSSClass.DEFAULT);
      } else {
        this.getFeatureNode(this.getState().getFoldedAncestor(feature)).hideSubtreeImpliesIndicator();
      }
    }
  }

  _hideExcludesConstraints (featureNode) {
    for (const feature of this.getSimpleConstraints().getExcludedFeatures(featureNode.getFeature())) {
      const featureNode = this.getFeatureNode(feature);
      if (featureNode) {
        featureNode.setCSSClass(CSSClass.DEFAULT);
      } else {
        this.getFeatureNode(this.getState().getFoldedAncestor(feature)).hideSubtreeExcludesIndicator();
      }
    }
  }

  showTransitiveClosure (featureNode) {
    for (const feature of this.getTransitiveClosures().getFeatures(featureNode.getFeature())) {
      const featureNode = this.getFeatureNode(feature);
      if (featureNode) {
        featureNode.setCSSClass(CSSClass.CLOSURE);
      } else {
        this.getFeatureNode(this.getState().getFoldedAncestor(feature)).showSubtreeClosureIndicator();
      }
    }
  }

  hideTransitiveClosure (featureNode) {
    for (const feature of this.getTransitiveClosures().getFeatures(featureNode.getFeature())) {
      const featureNode = this.getFeatureNode(feature);
      if (featureNode) {
        featureNode.setCSSClass(CSSClass.DEFAULT);
      } else {
        this.getFeatureNode(this.getState().getFoldedAncestor(feature)).hideSubtreeClosureIndicator();
      }
    }
  }
}

module.exports = IcicleView;
