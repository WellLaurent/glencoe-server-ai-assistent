const TermBuilder = require('./TermBuilder');

class SPASS {
  constructor (featureModel) {
    if (featureModel.constructor.name !== 'FeatureModel') { // workaround in order to prevent cyclic dependency
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }
    this.featureModel = featureModel;

    const termBuilder = new TermBuilder(featureModel);
    this.variables = [null, ...termBuilder.getVariables()]; // 1-based SPASS predicate index -> variables[0] === null
    this.term = termBuilder.getTerm();

    this._buildProblem();
    this._buildConjectures();
  }

  _buildProblem () {
    this.problem = 'begin_problem(FEATURE_MODEL).\nlist_of_descriptions.\nname({**}).\nauthor({**}).\nstatus(unknown).\ndescription({**}).\nend_of_list.\n';

    this.problem += this._createPredicatesList();
    this.problem += this._createFormula();

    this.problem += 'end_problem.\n';
  }

  _createPredicatesList () {
    let predicatesList = 'list_of_symbols.\npredicates[';

    for (let i = 1, n = this.variables.length; i < n; i++) {
      predicatesList += `(${i},0)${i < n - 1 ? ',' : ''}`;
    }

    predicatesList += '].\nend_of_list.\n';

    return predicatesList;
  }

  _createFormula () {
    let formulaeList = 'list_of_formulae(axioms).\nformula(';
    formulaeList += this._replaceFeatureIds(this.term.toSPASS());
    formulaeList += ').\nend_of_list.\n';
    return formulaeList;
  }

  _buildConjectures () {
    this.conjectures = this.featureModel.getConjectures().reduce((conjectures, conjecture) => {
      conjectures[conjecture.getId()] = this._replaceFeatureIds(conjecture.getTerm().toSPASS());
      return conjectures;
    }, {});
  }

  _replaceFeatureIds (formula) {
    for (let i = 1, n = this.variables.length; i < n; i++) {
      formula = formula.replaceAll(new RegExp(`"${this.variables[i]}"`, 'g'), i.toString()); // use RegExp in order replace all occurences of feature ID with 1-based predicate index
    }
    return formula;
  }

  getVariables () {
    return this.variables;
  }

  getConjectures () {
    return this.conjectures;
  }

  toString () {
    return this.problem;
  }

  static getFeatures (featureModel, formula) {
    if (featureModel.constructor.name !== 'FeatureModel') { // workaround in order to prevent cyclic dependency
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }
    if (!(typeof formula === 'string' && formula.length > 0)) {
      throw new TypeError("Argument 'formula' must be a non-empty string");
    }

    return SPASS.getIndices(formula).map(index => featureModel.getFeatureByIndex(index));
  }

  static replaceIndices (featureModel, formula, simplify = false) {
    if (featureModel.constructor.name !== 'FeatureModel') { // workaround in order to prevent cyclic dependency
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }
    if (!(typeof formula === 'string' && formula.length > 0)) {
      throw new TypeError("Argument 'formula' must be a non-empty string");
    }

    const indices = SPASS.getIndices(formula);
    indices.forEach(index => {
      const name = featureModel.getFeatureByIndex(index).getDistinctName();
      formula = formula.replaceAll(new RegExp(`\\b${index.toString()}\\b`, 'g'), simplify && !formula.includes(',') ? name : `"${name}"`);
    });

    return formula;
  }

  static getIndices (formula) {
    if (!(typeof formula === 'string' && formula.length > 0)) {
      throw new TypeError("Argument 'formula' must be a non-empty string");
    }

    return Array.from(new Set(formula.match(/\b\d+\b/g)));
  }
}

module.exports = SPASS;
