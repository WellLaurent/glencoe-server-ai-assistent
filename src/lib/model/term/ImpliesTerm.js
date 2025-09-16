const BinaryTerm = require('./BinaryTerm');

class ImpliesTerm extends BinaryTerm {
  getOperator () {
    return 'implies';
  }
}

module.exports = ImpliesTerm;
