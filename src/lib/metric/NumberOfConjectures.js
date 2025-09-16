const Metric = require('./Metric');

class NumberOfConjectures extends Metric {
  getName () {
    return super.getName('Conjectures');
  }

  getDescription () {
    return super.getDescription('The total number of conjectures');
  }

  getValue () {
    return this.getModel() ? this.getModel().getConjectures().length : super.getValue();
  }
}

module.exports = NumberOfConjectures;
