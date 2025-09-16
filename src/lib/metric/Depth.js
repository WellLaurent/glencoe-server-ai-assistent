const Metric = require('./Metric');

class Depth extends Metric {
  getName () {
    return super.getName('Depth');
  }

  getDescription () {
    return super.getDescription('The number of parent features of the selected feature');
  }

  getValue () {
    return this.getFeature() ? this.getFeature().getDepth() : super.getValue();
  }
}

module.exports = Depth;
