const Common = require('../../Common');
const ConstraintDisplay = require('../ConstraintDisplay');
const CSSClass = require('../CSSClass');
const FeatureType = require('../../model/FeatureType');
const HTMLFeatureNode = require('../HTMLFeatureNode');

const CSS_CLASS_CONSTRAINT_INDICATORS = 'constraintIndicators';

const FEATURE_TYPE_LABELS = {};
FEATURE_TYPE_LABELS[FeatureType.FEATURE] = 'Feature';
FEATURE_TYPE_LABELS[FeatureType.XOR] = 'Alternative';
FEATURE_TYPE_LABELS[FeatureType.OR] = 'Selection';
FEATURE_TYPE_LABELS[FeatureType.GENOR] = 'Selection with cardinalities';

class TableFeatureNode extends HTMLFeatureNode {
  constructor (view, feature, parentNode = null, childIndex = 0) {
    const DEFAULT_PADDING = 6;
    const LEVEL_INDENT = 25;

    super(view, feature, parentNode, childIndex);

    this.nameLabel = document.createElement('td');
    this.nameLabel.classList.add(CSSClass.NAME_LABEL);
    this.nameLabel.style.paddingLeft = (DEFAULT_PADDING + (feature.getDepth() * LEVEL_INDENT)) + 'px';
    this.getElement().appendChild(this.nameLabel);

    this.optionalIndicator = document.createElement('td');
    this.optionalIndicator.classList.add(CSSClass.OPTIONAL_INDICATOR);
    this.optionalIndicator.textContent = feature.isOptional() ? '✓' : '';
    this.getElement().appendChild(this.optionalIndicator);

    this.typeIndicator = document.createElement('td');
    this.typeIndicator.classList.add(CSSClass.TYPE_INDICATOR);
    this.typeIndicator.textContent = FEATURE_TYPE_LABELS[feature.getType()];
    this.getElement().appendChild(this.typeIndicator);

    this.cardinalitesLabel = document.createElement('td');
    this.cardinalitesLabel.classList.add(CSSClass.CARDINALITIES_LABEL);
    this.cardinalitesLabel.textContent = this.getCardinalitiesText();
    this.getElement().appendChild(this.cardinalitesLabel);

    this.constraintIndicators = document.createElement('td');
    this.constraintIndicators.classList.add(CSS_CLASS_CONSTRAINT_INDICATORS);

    this.impliesDirectionIndicator = document.createElement('span');
    this.impliesDirectionIndicator.classList.add(CSSClass.IMPLIES_DIRECTION_INDICATOR);
    this.constraintIndicators.appendChild(this.impliesDirectionIndicator);

    this.subtreeExcludeIndicator = document.createElement('span');
    this.subtreeExcludeIndicator.classList.add(CSSClass.SUBTREE_INDICATOR, CSSClass.EXCLUDES);
    this.subtreeExcludeIndicator.textContent = '▼';
    this.constraintIndicators.appendChild(this.subtreeExcludeIndicator);

    this.subtreeImpliesIndicator = document.createElement('span');
    this.subtreeImpliesIndicator.classList.add(CSSClass.SUBTREE_INDICATOR, CSSClass.IMPLIES);
    this.subtreeImpliesIndicator.textContent = '▼';
    this.constraintIndicators.appendChild(this.subtreeImpliesIndicator);

    this.subtreeClosureIndicator = document.createElement('span');
    this.subtreeClosureIndicator.classList.add(CSSClass.SUBTREE_INDICATOR, CSSClass.CLOSURE);
    this.subtreeClosureIndicator.textContent = '▼';
    this.constraintIndicators.appendChild(this.subtreeClosureIndicator);

    this._hideConstraintIndicators();

    this.getElement().appendChild(this.constraintIndicators);
  }

  createElement () {
    const row = document.createElement('tr');
    row.title = this.getFeature().getHint();
    return row;
  }

  setCSSClass (cssClass) {
    super.setCSSClass(cssClass);

    if (this.getCSSClass() === CSSClass.IMPLIES) {
      this._showImpliesDirectionIndicator();
    } else {
      this._hideImpliesDirectionIndicator();
    }
  }

  render () {
    const NAME_LABEL_MAX_LENGTH = 50;

    super.render();

    this.nameLabel.textContent = Common.truncateTextToLength(this.getNameText(), NAME_LABEL_MAX_LENGTH);
  }

  _onMouseOver () {
    super._onMouseOver();

    if (this.getView().getConstraintDisplay() === ConstraintDisplay.SELECTIVE) {
      this._showConstraints();
    } else if (this.getView().getConstraintDisplay() === ConstraintDisplay.TRANSITIVE) {
      this._showTransitiveClosure();
    }
  }

  _onMouseOut () {
    super._onMouseOut();

    if (this.getView().getConstraintDisplay() === ConstraintDisplay.SELECTIVE) {
      this._hideConstraints();
    } else if (this.getView().getConstraintDisplay() === ConstraintDisplay.TRANSITIVE) {
      this._hideTransitiveClosure();
    }
  }

  _showConstraints () {
    this._showImpliesConstraints();
    this._showExcludeConstraints();
  }

  _showImpliesConstraints () {
    for (const feature of this.getView().getSimpleConstraints().getImpliedFeatures(this.getFeature())) {
      const featureNode = this.getView().getFeatureNode(feature);
      if (featureNode) {
        featureNode.impliesDirectionIndicator.textContent = '←';
        featureNode.setCSSClass(CSSClass.IMPLIES);
      } else {
        this.getView().getFeatureNode(this.getView().getState().getFoldedAncestor(feature))._showSubtreeImpliesIndicator();
      }
    }

    for (const feature of this.getView().getSimpleConstraints().getImplyingFeatures(this.getFeature())) {
      const featureNode = this.getView().getFeatureNode(feature);
      if (featureNode) {
        featureNode.impliesDirectionIndicator.textContent = '→';
        featureNode.setCSSClass(CSSClass.IMPLIES);
      } else {
        this.getView().getFeatureNode(this.getView().getState().getFoldedAncestor(feature))._showSubtreeImpliesIndicator();
      }
    }
  }

  _showExcludeConstraints () {
    for (const feature of this.getView().getSimpleConstraints().getExcludedFeatures(this.getFeature())) {
      const featureNode = this.getView().getFeatureNode(feature);
      if (featureNode) {
        featureNode.setCSSClass(CSSClass.EXCLUDES);
      } else {
        this.getView().getFeatureNode(this.getView().getState().getFoldedAncestor(feature))._showSubtreeExcludesIndicator();
      }
    }
  }

  _hideConstraints () {
    this._hideImpliesConstraints();
    this._hideExcludesConstraints();
  }

  _hideImpliesConstraints () {
    for (const feature of this.getView().getSimpleConstraints().getExcludedFeatures(this.getFeature())) {
      const featureNode = this.getView().getFeatureNode(feature);
      if (featureNode) {
        featureNode.setCSSClass(CSSClass.DEFAULT);
      } else {
        this.getView().getFeatureNode(this.getView().getState().getFoldedAncestor(feature))._hideSubtreeExcludesIndicator();
      }
    }

    for (const feature of this.getView().getSimpleConstraints().getImpliedFeatures(this.getFeature())) {
      const featureNode = this.getView().getFeatureNode(feature);
      if (featureNode) {
        featureNode.setCSSClass(CSSClass.DEFAULT);
      } else {
        this.getView().getFeatureNode(this.getView().getState().getFoldedAncestor(feature))._hideSubtreeImpliesIndicator();
      }
    }
  }

  _hideExcludesConstraints () {
    for (const feature of this.getView().getSimpleConstraints().getImplyingFeatures(this.getFeature())) {
      const featureNode = this.getView().getFeatureNode(feature);
      if (featureNode) {
        featureNode.setCSSClass(CSSClass.DEFAULT);
      } else {
        this.getView().getFeatureNode(this.getView().getState().getFoldedAncestor(feature))._hideSubtreeImpliesIndicator();
      }
    }
  }

  _showTransitiveClosure () {
    for (const feature of this.getView().getTransitiveClosures().getFeatures(this.getFeature())) {
      const featureNode = this.getView().getFeatureNode(feature);
      if (featureNode) {
        featureNode.setCSSClass(CSSClass.CLOSURE);
      } else {
        this.getView().getFeatureNode(this.getView().getState().getFoldedAncestor(feature))._showSubtreeClosureIndicator();
      }
    }
  }

  _hideTransitiveClosure () {
    for (const feature of this.getView().getTransitiveClosures().getFeatures(this.getFeature())) {
      const featureNode = this.getView().getFeatureNode(feature);
      if (featureNode) {
        featureNode.setCSSClass(CSSClass.DEFAULT);
      } else {
        this.getView().getFeatureNode(this.getView().getState().getFoldedAncestor(feature))._hideSubtreeClosureIndicator();
      }
    }
  }

  _hideConstraintIndicators () {
    this._hideImpliesDirectionIndicator();
    this._hideSubtreeExcludesIndicator();
    this._hideSubtreeImpliesIndicator();
    this._hideSubtreeClosureIndicator();
  }

  _hideImpliesDirectionIndicator () {
    this._hideIndicator(this.impliesDirectionIndicator);
  }

  _hideSubtreeExcludesIndicator () {
    this._hideIndicator(this.subtreeExcludeIndicator);
  }

  _hideSubtreeImpliesIndicator () {
    this._hideIndicator(this.subtreeImpliesIndicator);
  }

  _hideSubtreeClosureIndicator () {
    this._hideIndicator(this.subtreeClosureIndicator);
  }

  _showImpliesDirectionIndicator () {
    this._showIndicator(this.impliesDirectionIndicator);
  }

  _showSubtreeExcludesIndicator () {
    this._showIndicator(this.subtreeExcludeIndicator);
  }

  _showSubtreeImpliesIndicator () {
    this._showIndicator(this.subtreeImpliesIndicator);
  }

  _showSubtreeClosureIndicator () {
    this._showIndicator(this.subtreeClosureIndicator);
  }

  _hideIndicator (indicator) {
    if (indicator) {
      indicator.classList.add(CSSClass.HIDDEN);
    }
  }

  _showIndicator (indicator) {
    if (indicator) {
      indicator.classList.remove(CSSClass.HIDDEN);
    }
  }

  static getHeaderNode () {
    const thead = document.createElement('thead');

    const thName = document.createElement('th');
    thName.classList.add(CSSClass.NAME_LABEL);
    thName.textContent = 'Name';
    thead.appendChild(thName);

    const thOptional = document.createElement('th');
    thOptional.classList.add(CSSClass.OPTIONAL_INDICATOR);
    thOptional.textContent = 'Optional';
    thead.appendChild(thOptional);

    const thType = document.createElement('th');
    thType.classList.add(CSSClass.TYPE_INDICATOR);
    thType.textContent = 'Type';
    thead.appendChild(thType);

    const thCardinalities = document.createElement('th');
    thCardinalities.classList.add(CSSClass.CARDINALITIES_LABEL);
    thCardinalities.textContent = 'Cardinalities';
    thead.appendChild(thCardinalities);

    const thConstraintIndicators = document.createElement('th');
    thConstraintIndicators.classList.add(CSS_CLASS_CONSTRAINT_INDICATORS);
    thConstraintIndicators.textContent = 'Constraints';
    thead.appendChild(thConstraintIndicators);

    return thead;
  }
}

module.exports = TableFeatureNode;
