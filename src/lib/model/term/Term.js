class Term {
  getOperator () {
    throw new Error('Term.getOperator() is abstract');
  }

  isCNF () {
    return this.isLiteral() || this.isClause() || this.isConjunctionOfLiteralsAndClauses();
  }

  isLiteral () {
    return false;
  }

  isClause () {
    return false;
  }

  isConjunctionOfLiteralsAndClauses () {
    return false;
  }

  clone (featureModel) { // eslint-disable-line no-unused-vars
    throw new Error('Term.clone() is abstract');
  }

  toSPASS (options = null) {
    return this._toSPASS(this).toString(options);
  }

  _toSPASS () {
    throw new Error('Term._toSPASS() is abstract');
  }

  toString (options = null) { // eslint-disable-line no-unused-vars
    throw new Error('Term.toString() is abstract');
  }
}

Term.INDENT = '  ';
Term.NEWLINE = '\n';

module.exports = Term;
