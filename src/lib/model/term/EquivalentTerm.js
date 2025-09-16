const BinaryTerm = require('./BinaryTerm');

class EquivalentTerm extends BinaryTerm {
  getOperator () {
    return 'equiv';
  }
}

module.exports = EquivalentTerm;
