const AndTerm = require('./AndTerm');
const BinaryTerm = require('./BinaryTerm');
const NotTerm = require('./NotTerm');

class ExcludesTerm extends BinaryTerm {
  getOperator () {
    return 'excludes';
  }

  _toSPASS () {
    return new NotTerm(new AndTerm([this.getLeftOperand(), this.getRightOperand()]))._toSPASS();
  }
}

module.exports = ExcludesTerm;
