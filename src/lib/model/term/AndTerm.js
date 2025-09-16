const NaryTerm = require('./NaryTerm');

class AndTerm extends NaryTerm {
  getOperator () {
    return 'and';
  }

  isConjunctionOfLiteralsAndClauses () {
    return this.getOperands().every(operand => operand.isLiteral() || operand.isClause());
  }
}

module.exports = AndTerm;
