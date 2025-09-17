const FormulaField = require('../../lib/glencoe-lib').FormulaField;

const SATSolver = require('./SATSolver');

class SharpSATSolver extends SATSolver {
  checkUniqueFeatures (formulae, args) {
    const variables = formulae[FormulaField.VARIABLES];
    if (!variables) {
      return Promise.reject(SATSolver.VARIABLES_NOT_FOUND);
    }

    // VARIABLE_PLACEHOLDER is unique iff and(cnf,VARIABLE_PLACEHOLDER) -> #SAT === 1,
    // i.e. there is one single satisfying assignment in which VARIABLE_PLACEHOLDER is true
    return this.checkPossibleConfigurationsForEachVariable(formulae, SATSolver.VARIABLE_PLACEHOLDER, args).then(results => {
      return Promise.resolve(this.getVariablesWithSingleConfiguration(results, variables));
    });
  }

  getVariablesWithSingleConfiguration (results, variables) {
    const result = [];
    for (let i = 0; i < results.length; i++) {
      if (results[i].isEqualTo(1)) {
        result.push(variables[i + 1]); // 1-based SPASS predicate index -> variables[0] === null
      }
    }
    return result;
  }

  checkCommonalities (formulae, args) {
    const variables = formulae[FormulaField.VARIABLES];
    if (!variables) {
      return Promise.reject(SATSolver.VARIABLES_NOT_FOUND);
    }

    return this.checkPossibleConfigurations(formulae, args).then(possibleConfigurations => {
      return this.checkPossibleConfigurationsForEachVariable(formulae, SATSolver.VARIABLE_PLACEHOLDER, args).then(possibleConfigurationsForEachVariable => {
        return Promise.resolve(this.getCommonalities(possibleConfigurations, possibleConfigurationsForEachVariable, variables));
      });
    });
  }

  getCommonalities (possibleConfigurations, possibleConfigurationsForEachVariable, variables) {
    const result = {};
    for (let i = 0; i < possibleConfigurationsForEachVariable.length; i++) {
      const possibleConfigurationsForCurrentVariable = possibleConfigurationsForEachVariable[i];
      result[variables[i + 1]] = possibleConfigurationsForCurrentVariable.isZero() ? 0 : (possibleConfigurationsForEachVariable[i].div(possibleConfigurations).toNumber());
    }
    return result;
  }

  checkPossibleConfigurationsForEachVariable (formulae, conjectureTemplate, args) {
    const dimacs = formulae[FormulaField.DIMACS];
    if (!dimacs) {
      return Promise.reject(SATSolver.DIMACS_NOT_FOUND);
    }

    const variables = formulae[FormulaField.VARIABLES];
    if (!variables) {
      return Promise.reject(SATSolver.VARIABLES_NOT_FOUND);
    }

    const fileContents = [];
    for (let i = 1; i < variables.length; i++) {
      fileContents.push(this.getConjectureFileContent(dimacs, conjectureTemplate.replace(SATSolver.VARIABLE_PLACEHOLDER, i)));
    }

    return this.execMultiple(fileContents, args, this.parseSHARPSAT);
  }

  parseSAT (output) {
    try {
      return this.parseSHARPSAT(output).isGreaterThan(0);
    } catch (error) {
      return super.parseSAT(output);
    }
  }
}

module.exports = SharpSATSolver;
