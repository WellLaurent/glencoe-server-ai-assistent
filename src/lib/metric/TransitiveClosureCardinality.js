const Metric = require('./Metric');
const TransitiveClosures = require('../constraints/TransitiveClosures');

class TransitiveClosureCardinality extends Metric {
  constructor () {
    super();

    this.transitiveClosures = null;
  }

  getName () {
    return super.getName('Transitive Closure Cardinality');
  }

  getDescription () {
    return super.getDescription('The number of features that are directly or indirectly linked to the selected feature by any constraints');
  }

  getValue () {
    return this.transitiveClosures && this.getFeature() && this.transitiveClosures.getFeatures(this.getFeature()) ? this.transitiveClosures.getFeatures(this.getFeature()).size : super.getValue();
  }

  setModel (value) {
    super.setModel(value);

    this.transitiveClosures = this.getModel() ? TransitiveClosures.get(this.getModel()) : null;
  }
}

module.exports = TransitiveClosureCardinality;
