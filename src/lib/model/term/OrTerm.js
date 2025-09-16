const NaryTerm = require('./NaryTerm');

class OrTerm extends NaryTerm {
  getOperator () {
    return 'or';
  }

  isClause () {
    return this.getOperands().every(operand => operand.isLiteral());
  }
}

module.exports = OrTerm;
