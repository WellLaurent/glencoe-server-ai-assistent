const Exporter = require('./Exporter');
const FormulaField = require('../formula/FormulaField');

class DIMACSExporter extends Exporter {
  export (featureModel, pseudonymize = false) {
    super.export(featureModel, pseudonymize);

    const comments = this.pseudonymize ? '' : this._createComments(featureModel);
    const dimacs = featureModel.getFormula(FormulaField.DIMACS);

    return comments + dimacs;
  }

  _createComments (featureModel) {
    let comments = this._createCommentLine(`Feature Model: ${featureModel.getName()}`);

    comments += this._createCommentLine('Features:');
    const variables = featureModel.getFormula(FormulaField.VARIABLES);
    for (let i = 1, n = variables.length; i < n; i++) {
      comments += this._createCommentLine(`${i}: ${featureModel.getFeature(variables[i]).getName()}`);
    }

    return comments;
  }

  _createCommentLine (content) {
    return `c ${content}\n`;
  }

  getMIMEType () {
    return 'text/plain';
  }

  getFileExtension () {
    return '.cnf';
  }
}

module.exports = DIMACSExporter;
