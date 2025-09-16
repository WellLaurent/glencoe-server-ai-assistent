const Metric = require('./Metric');

class MaximalNumberOfChildren extends Metric {
  getName () {
    return super.getName('Max. Children per Feature');
  }

  getDescription () {
    return super.getDescription('The maximal number of children per feature');
  }

  getValue () {
    return this.getModel() ? Array.from(this.getModel().getFeatures().values()).reduce((max, feature) => Math.max(max, feature.getChildCount()), 0) : super.getValue();
  }
}

module.exports = MaximalNumberOfChildren;
