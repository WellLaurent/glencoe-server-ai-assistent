const Metric = require('./Metric');

class AverageNumberOfChildren extends Metric {
  getName () {
    return super.getName('Avg. Children per Feature');
  }

  getDescription () {
    return super.getDescription('The average number of children per feature');
  }

  getValue () {
    if (!this.getModel()) {
      return super.getValue();
    }

    const features = Array.from(this.getModel().getFeatures().values());
    return this.getModel() ? (features.reduce((sum, feature) => sum + feature.getChildCount(), 0)) / features.length : super.getValue();
  }
}

module.exports = AverageNumberOfChildren;
