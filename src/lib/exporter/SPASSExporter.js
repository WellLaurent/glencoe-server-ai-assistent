const Exporter = require('./Exporter');
const FormulaField = require('../formula/FormulaField');

class SPASSExporter extends Exporter {
  export (featureModel, pseudonymize = false) {
    super.export(featureModel, pseudonymize);

    let spassFormula = featureModel.getFormula(FormulaField.SPASS);

    if (!this.pseudonymize) {
      spassFormula = spassFormula.replace('name({**}).', this._createName(featureModel));
      spassFormula = spassFormula.replace('description({**}).', this._createDescription(featureModel));
    }

    const conjectureFormulae = this._createConjectureFormulae(featureModel.getFormula(FormulaField.CONJECTURES));
    if (conjectureFormulae) {
      const insertPos = spassFormula.indexOf('end_problem.');
      spassFormula = `${spassFormula.substring(0, insertPos)}${conjectureFormulae}${spassFormula.substring(insertPos)}`;
    }

    return spassFormula;
  }

  _createName (featureModel) {
    return `name({*${featureModel.getName()}*}).`;
  }

  _createDescription (featureModel) {
    let description = 'description({*';

    const variables = featureModel.getFormula(FormulaField.VARIABLES);
    for (let i = 1, n = variables.length; i < n; i++) {
      description += `(${i}: ${featureModel.getFeature(variables[i]).getName()})${i < n - 1 ? ',' : ''}`;
    }

    description += '*}).';

    return description;
  }

  _createConjectureFormulae (conjectures) {
    let conjectureFormulae = '';

    for (const id in conjectures) {
      conjectureFormulae += `formula(${conjectures[id]}).\n`;
    }

    if (conjectureFormulae.length) {
      conjectureFormulae = `list_of_formulae(conjectures).\n${conjectureFormulae}end_of_list.\n`;
    }

    return conjectureFormulae;
  }

  getMIMEType () {
    return 'text/plain';
  }

  getFileExtension () {
    return '.spass';
  }
}

module.exports = SPASSExporter;
