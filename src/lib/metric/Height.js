const Metric = require('./Metric');

class Height extends Metric {
  getName () {
    return super.getName('Height');
  }

  getDescription () {
    return super.getDescription('The maximal feature depth');
  }

  getValue () {
    return this.getModel() ? this.getModel().getHeight() : super.getValue();
  }
}

module.exports = Height;
