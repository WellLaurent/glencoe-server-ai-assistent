const AndTerm = require('./AndTerm');
const EquivalentTerm = require('./EquivalentTerm');
const NaryTerm = require('./NaryTerm');
const NotTerm = require('./NotTerm');

class XorTerm extends NaryTerm {
  getOperator () {
    return 'xor';
  }

  _toSPASS () {
    const operands = this.getOperands();

    if (operands.length === 1) {
      return operands[0]._toSPASS();
    } else {
      const andOperands = [];

      for (let currentOperandIndex = 0, n = operands.length; currentOperandIndex < n; currentOperandIndex++) {
        const currentOperand = operands[currentOperandIndex];

        const negatedSiblingOperands = [];
        for (let siblingOperandIndex = 0; siblingOperandIndex < n; siblingOperandIndex++) {
          if (siblingOperandIndex !== currentOperandIndex) {
            negatedSiblingOperands.push(new NotTerm(operands[siblingOperandIndex]));
          }
        }

        andOperands.push(new EquivalentTerm(currentOperand, negatedSiblingOperands.length > 1 ? new AndTerm(negatedSiblingOperands) : negatedSiblingOperands[0]));
      }

      return new AndTerm(andOperands)._toSPASS();
    }
  }
}

module.exports = XorTerm;
