const Configuration = require('../model/Configuration');
const Feature = require('../model/Feature');

class ViewState {
  constructor () {
    this.highlightedFeatures = new Set();
    this.foldedFeatures = new Set();
    this.configuration = null;
  }

  highlight (feature) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }
    this.highlightedFeatures.add(feature);
  }

  isHighlighted (feature) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }
    return this.highlightedFeatures.has(feature);
  }

  resetHighlighting () {
    this.highlightedFeatures.clear();
  }

  getFoldedFeatures () {
    return Array.from(this.foldedFeatures);
  }

  unfold (feature) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    let parentFeature = feature.getParent();
    while (parentFeature) {
      if (this.isFolded(parentFeature)) {
        this.toggleFolding(parentFeature);
      }
      parentFeature = parentFeature.getParent();
    }
  }

  getFoldedAncestor (feature) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    let topMostFoldedAncestor = null;

    let parentFeature = feature.getParent();
    while (parentFeature) {
      if (this.isFolded(parentFeature)) {
        topMostFoldedAncestor = parentFeature;
      }
      parentFeature = parentFeature.getParent();
    }

    return topMostFoldedAncestor;
  }

  isFolded (feature) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }
    return this.foldedFeatures.has(feature);
  }

  toggleFolding (feature) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    if (this.foldedFeatures.has(feature)) {
      this.foldedFeatures.delete(feature);
    } else {
      this.foldedFeatures.add(feature);
    }
  }

  setConfiguration (configuration) {
    if (configuration && !(configuration instanceof Configuration)) {
      throw new TypeError("Argument 'configuration' must be of type 'Configuration'");
    }
    this.configuration = configuration;
  }

  getConfiguration () {
    return this.configuration;
  }
}

module.exports = ViewState;
