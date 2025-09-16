const Term = require('./Term');

class NaryTerm extends Term {
  constructor (operands) {
    super();

    this.setOperands(operands);
  }

  getOperands () {
    return this.operands;
  }

  getOperand (operandIndex) {
    return this.getOperands()[operandIndex];
  }

  setOperands (value) {
    if (!Array.isArray(value)) {
      throw new TypeError("Argument 'value' must be of type 'Array'");
    }

    if (value.length === 0) {
      throw new TypeError("Argument 'value' must be a non-empty array");
    }

    this.operands = value;
  }

  clone (featureModel) {
    return new this.constructor(this.getOperands().map(operand => operand.clone(featureModel)));
  }

  _toSPASS () {
    if (this.getOperands().length === 1) {
      return this.getOperand(0)._toSPASS(); // replace NaryTerm with single operand
    } else {
      return new this.constructor(this.getOperands().map(operand => operand._toSPASS()));
    }
  }

  toString (options = null) {
    options = options || {};
    options.format = options.format || false;
    options.indent = options.indent || 0;

    const indent = options.indent++;

    let result = `${this.getOperator()}(`;

    const operands = this.getOperands();
    for (let i = 0, n = operands.length; i < n; i++) {
      if (options.format) {
        result += `${Term.NEWLINE}${Term.INDENT.repeat(indent + 1)}`;
      }

      const operand = operands[i];
      result += `${operand.toString(options)}${i < n - 1 ? ',' : ''}`;
    }

    if (options.format) {
      result += `${Term.NEWLINE}${Term.INDENT.repeat(indent)}`;
    }
    result += ')';

    return result;
  }
}

module.exports = NaryTerm;
