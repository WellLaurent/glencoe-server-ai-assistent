const Event = require('../Event');
const Feature = require('../model/Feature');
const FeatureModel = require('../model/FeatureModel');

class TransitiveClosures {
  constructor (featureModel) {
    if (!(featureModel instanceof FeatureModel)) {
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }

    this._buildTransitiveClosures(featureModel);

    Event.on(FeatureModel.BEFORE_MODIFIED, modifiedModel => {
      if (modifiedModel === featureModel) {
        this._buildTransitiveClosures(featureModel);
      }
    });
  }

  _buildTransitiveClosures (featureModel) {
    this.allConstraints = featureModel.getConstraints();

    this.featuresOfContraints = new Map();
    for (const constraint of this.allConstraints) {
      this.featuresOfContraints.set(constraint.getId(), constraint.getFeatures());
    }

    this.features = new Map();
    this.constraints = new Map();

    const features = new Set(featureModel.getFeatures().values());
    while (features.size > 0) {
      const transitiveClosure = this._bfs(features.values().next().value);

      transitiveClosure.features.forEach(feature => {
        this.features.set(feature.getId(), transitiveClosure.features);
        this.constraints.set(feature.getId(), transitiveClosure.constraints);

        features.delete(feature);
      });
    }
  }

  _bfs (feature) {
    const features = new Set();
    const constraints = new Set();

    // every feature is within its own transitive closure
    features.add(feature);

    // BFS traversing of constraints to identify a disjunct subgraph
    const visited = new Set();
    const queue = [];

    visited.add(feature);
    queue.push(feature);

    while (queue.length > 0) {
      const currentFeature = queue.pop();

      for (const constraint of this.allConstraints) {
        const featuresInTerm = this.featuresOfContraints.get(constraint.getId());

        if (featuresInTerm.has(currentFeature)) {
          constraints.add(constraint);

          for (const featureInTerm of featuresInTerm) {
            if (featureInTerm !== currentFeature && !visited.has(featureInTerm)) {
              features.add(featureInTerm);

              visited.add(featureInTerm);
              queue.push(featureInTerm);
            }
          }
        }
      }
    }

    return { features, constraints };
  }

  getConstraints (feature) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    return this.constraints.get(feature.getId());
  }

  getFeatures (feature) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    return this.features.get(feature.getId());
  }

  static get (featureModel) {
    if (!(featureModel instanceof FeatureModel)) {
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }

    if (!TransitiveClosures.INSTANCES.has(featureModel)) {
      TransitiveClosures.INSTANCES.set(featureModel, new TransitiveClosures(featureModel));
    }

    return TransitiveClosures.INSTANCES.get(featureModel);
  }
}

TransitiveClosures.INSTANCES = new Map();

module.exports = TransitiveClosures;
