const Event = require('../Event');
const ExcludesTerm = require('../model/term/ExcludesTerm');
const Feature = require('../model/Feature');
const FeatureModel = require('../model/FeatureModel');
const ImpliesTerm = require('../model/term/ImpliesTerm');

class SimpleConstraints {
  constructor (featureModel) {
    if (!(featureModel instanceof FeatureModel)) {
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }

    this._processFeatureModel(featureModel);

    Event.on(FeatureModel.BEFORE_MODIFIED, modifiedModel => {
      if (modifiedModel === featureModel) {
        this._processFeatureModel(featureModel);
      }
    });
  }

  _processFeatureModel (featureModel) {
    this.excludedFeatures = new Map();
    this.impliedFeatures = new Map();
    this.implyingFeatures = new Map();

    for (const featureId of featureModel.getFeatures().keys()) {
      this.excludedFeatures.set(featureId, new Set());
      this.impliedFeatures.set(featureId, new Set());
      this.implyingFeatures.set(featureId, new Set());
    }

    for (const constraint of featureModel.getSimpleConstraints()) {
      const rootTerm = constraint.getTerm();
      const leftFeature = rootTerm.getLeftOperand().getFeature();
      const rightFeature = rootTerm.getRightOperand().getFeature();

      if (rootTerm instanceof ExcludesTerm) {
        this.excludedFeatures.get(leftFeature.getId()).add(rightFeature);
        this.excludedFeatures.get(rightFeature.getId()).add(leftFeature);
      } else if (rootTerm instanceof ImpliesTerm) {
        this.impliedFeatures.get(leftFeature.getId()).add(rightFeature);
        this.implyingFeatures.get(rightFeature.getId()).add(leftFeature);
      }
    }
  }

  getExcludedFeatures (feature) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    return this.excludedFeatures.get(feature.getId());
  }

  getImpliedFeatures (feature) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    return this.impliedFeatures.get(feature.getId());
  }

  getImplyingFeatures (feature) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    return this.implyingFeatures.get(feature.getId());
  }

  static get (featureModel) {
    if (!(featureModel instanceof FeatureModel)) {
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }

    if (!SimpleConstraints.INSTANCES.has(featureModel)) {
      SimpleConstraints.INSTANCES.set(featureModel, new SimpleConstraints(featureModel));
    }

    return SimpleConstraints.INSTANCES.get(featureModel);
  }
}

SimpleConstraints.INSTANCES = new Map();

module.exports = SimpleConstraints;
