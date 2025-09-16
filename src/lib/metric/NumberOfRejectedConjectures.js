const Metric = require('./Metric');

class NumberOfRejectedConjectures extends Metric {
  getName () {
    return super.getName('Rejected Conjectures');
  }

  getDescription () {
    return super.getDescription('The number of rejected conjectures');
  }

  getValue () {
    if (this.getModel() && this.getModel().getConjectures().length > 0 && this.getModel().getConjectures().every(conjecture => conjecture.getStatus() !== null)) {
      return this.getModel().getConjectures().filter(conjecture => conjecture.getStatus() === false).length;
    } else {
      return super.getValue();
    }
  }
}

module.exports = NumberOfRejectedConjectures;
