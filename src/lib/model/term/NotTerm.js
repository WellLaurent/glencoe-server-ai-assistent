const FeatureTerm = require('./FeatureTerm');
const UnaryTerm = require('./UnaryTerm');

class NotTerm extends UnaryTerm {
  getOperator () {
    return 'not';
  }

  isLiteral () {
    return this.getOperand() instanceof FeatureTerm;
  }

  _toSPASS () {
    let term = super._toSPASS();
    if (term.getOperand() instanceof NotTerm) {
      term = term.getOperand().getOperand();
    }
    return term;
  }
}

module.exports = NotTerm;
