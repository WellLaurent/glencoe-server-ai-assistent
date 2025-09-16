const Term = require('./Term');

class BinaryTerm extends Term {
  constructor (leftOperand, rightOperand) {
    super();

    this.setLeftOperand(leftOperand);
    this.setRightOperand(rightOperand);
  }

  getLeftOperand () {
    return this.leftOperand;
  }

  setLeftOperand (value) {
    if (!(value instanceof Term)) {
      throw new TypeError("Argument 'value' must be of type 'Term'");
    }
    this.leftOperand = value;
  }

  getRightOperand () {
    return this.rightOperand;
  }

  setRightOperand (value) {
    if (!(value instanceof Term)) {
      throw new TypeError("Argument 'value' must be of type 'Term'");
    }
    this.rightOperand = value;
  }

  clone (featureModel) {
    return new this.constructor(this.getLeftOperand().clone(featureModel), this.getRightOperand().clone(featureModel));
  }

  _toSPASS () {
    return new this.constructor(this.getLeftOperand()._toSPASS(), this.getRightOperand()._toSPASS());
  }

  toString (options = null) {
    options = options || {};
    options.format = options.format || false;
    options.indent = options.indent || 0;

    const indent = options.indent++;

    let result = `${this.getOperator()}(`;

    if (options.format) {
      result += `${Term.NEWLINE}${Term.INDENT.repeat(indent + 1)}`;
    }
    result += this.leftOperand.toString(options);

    result += ',';

    if (options.format) {
      result += `${Term.NEWLINE}${Term.INDENT.repeat(indent + 1)}`;
    }
    result += this.rightOperand.toString(options);

    if (options.format) {
      result += `${Term.NEWLINE}${Term.INDENT.repeat(indent)}`;
    }
    result += ')';

    return result;
  }
}

module.exports = BinaryTerm;
