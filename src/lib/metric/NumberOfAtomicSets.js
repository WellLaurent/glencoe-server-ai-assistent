const Metric = require('./Metric');

class NumberOfAtomicSets extends Metric {
  getName () {
    return super.getName('Atomic Sets');
  }

  getDescription () {
    return super.getDescription('The number of atomic sets');
  }

  getValue () {
    return this.getModel() && this.getModel().getAtomicSets() ? this.getModel().getAtomicSets().length : super.getValue();
  }
}

module.exports = NumberOfAtomicSets;
