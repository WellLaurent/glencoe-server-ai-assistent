const Term = require('./Term');

class UnaryTerm extends Term {
  constructor (operand) {
    super();

    this.setOperand(operand);
  }

  getOperand () {
    return this.operand;
  }

  setOperand (value) {
    if (!(value instanceof Term)) {
      throw new TypeError("Argument 'value' must be of type 'Term'");
    }
    this.operand = value;
  }

  clone (featureModel) {
    return new this.constructor(this.operand.clone(featureModel));
  }

  _toSPASS () {
    return new this.constructor(this.operand._toSPASS());
  }

  toString (options = null) {
    return `${this.getOperator()}(${this.operand.toString(options)})`;
  }
}

module.exports = UnaryTerm;
