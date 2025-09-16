const TransitiveClosureCardinality = require('./TransitiveClosureCardinality');

class Impact extends TransitiveClosureCardinality {
  constructor () {
    super();

    this.largestTransitiveClosureCardinality = null;
  }

  getName () {
    return super.getName('Impact');
  }

  getDescription () {
    return super.getDescription('A value between 0 and 1 indicating the potential impact of changes made to the selected feature');
  }

  getValue () {
    if (super.getValue() === null || this.largestTransitiveClosureCardinality === null) {
      return null;
    } else {
      const levelImpact = 1 / (this.getFeature().getDepth() + 1); // minimalValue -> 0 (for leafs), maximalValue: 1 (for root feature)
      const transitiveClosureCardinality = super.getValue(); // minimalValue: 1 (no constraints), maximalValue: this.largestTransitiveClosureCardinality
      const impact = levelImpact * transitiveClosureCardinality; // minimalValue -> 0, maximalValue: largestTransitiveClosureCardinality
      return impact / this.largestTransitiveClosureCardinality; // minimalValue -> 0, maximalValue: 1
    }
  }

  setModel (value) {
    super.setModel(value);

    this.featureCount = this.getModel() ? this.getModel().getFeatures().size : null;

    if (this.getModel()) {
      const metric = new TransitiveClosureCardinality();
      metric.setModel(this.getModel());

      this.largestTransitiveClosureCardinality = Array.from(this.getModel().getFeatures().values()).map(feature => {
        metric.setFeature(feature);
        return metric.getValue();
      }).reduce((max, value) => {
        return Math.max(max, value);
      });
    } else {
      this.largestTransitiveClosureCardinality = null;
    }
  }
}

module.exports = Impact;
