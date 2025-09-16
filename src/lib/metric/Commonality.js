const Metric = require('./Metric');

class Commonality extends Metric {
  getName () {
    return super.getName('Commonality');
  }

  getDescription () {
    return super.getDescription('The proportion of possible configurations the selected feature is part of');
  }

  getValue () {
    return this.getFeature() && this.getFeature().getModel() ? this.getFeature().getModel().getCommonality(this.getFeature()) : super.getValue();
  }
}

module.exports = Commonality;
