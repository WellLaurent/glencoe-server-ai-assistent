const Metric = require('./Metric');

class Homogeneity extends Metric {
  getName () {
    return super.getName('Homogeneity');
  }

  getDescription () {
    return super.getDescription('The ratio between the sum of commonalities and the number of features');
  }

  getValue () {
    return this.getModel() && this.getModel().getCommonalities() ? Object.values(this.getModel().getCommonalities()).reduce((a, b) => a + b) / this.getModel().getFeatures().size : super.getValue();
  }
}

module.exports = Homogeneity;
