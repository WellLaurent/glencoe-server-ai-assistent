const FormulaField = require('./FormulaField');
const SPASS = require('./SPASS');

class FormulaeBuilder {
  constructor (featureModel) {
    if (featureModel.constructor.name !== 'FeatureModel') { // workaround in order to prevent cyclic dependency
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }

    const spass = new SPASS(featureModel);

    this.formulae = {
      [FormulaField.SPASS]: spass.toString(),
      [FormulaField.VARIABLES]: spass.getVariables(),
      [FormulaField.CONJECTURES]: spass.getConjectures()
    };
  }

  getFormulae () {
    return this.formulae;
  }
}

module.exports = FormulaeBuilder;
