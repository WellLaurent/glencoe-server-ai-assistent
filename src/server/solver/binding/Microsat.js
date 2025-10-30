const glencoe = require('../../../lib/glencoe-lib');
const Analysis = glencoe.Analysis;
const FormulaField = glencoe.FormulaField;

const SATSolver = require('../SATSolver');

const CMD = 'microsat';
const SAT_ARGS = [];
const CONFIG_ARGS = ['--propagate'];

class Microsat extends SATSolver {
  constructor () {
    super('microsat', CMD);

    this.addAnalysis(Analysis.CONSISTENCY, this.checkConsistency);
    this.addAnalysis(Analysis.CONJECTURES, this.checkConjectures);
    this.addAnalysis(Analysis.COMMONFEATURES, this.checkCommonFeatures);
    this.addAnalysis(Analysis.DEADFEATURES, this.checkDeadFeatures);
    this.addAnalysis(Analysis.ATOMICSETS, this.checkAtomicSets);
  }

  checkConsistency (formulae) {
    return super.checkConsistency(formulae, SAT_ARGS);
  }

  checkConjectures (formulae) {
    return super.checkConjectures(formulae, SAT_ARGS);
  }

  checkCommonFeatures (formulae) {
    return super.checkCommonFeatures(formulae, SAT_ARGS);
  }

  checkDeadFeatures (formulae) {
    return super.checkDeadFeatures(formulae, SAT_ARGS);
  }

  checkAtomicSets (formulae) {
    return super.checkAtomicSets(formulae, SAT_ARGS);
  }

  configure (formulae) {
    let dimacs = formulae[FormulaField.DIMACS];
    if (!dimacs) {
      return Promise.reject(SATSolver.DIMACS_NOT_FOUND);
    }

    const selectedVariables = formulae[FormulaField.USER_SELECTED_VARIABLES];
    if (!selectedVariables) {
      return Promise.reject(SATSolver.SELECTED_VARIABLES_NOT_FOUND);
    }

    const deselectedVariables = formulae[FormulaField.USER_DESELECTED_VARIABLES];
    if (!deselectedVariables) {
      return Promise.reject(SATSolver.DESELECTED_VARIABLES_NOT_FOUND);
    }

    dimacs = `${this.createDIMACSCommentsForConfiguration(selectedVariables, deselectedVariables)}${dimacs}`;

    return this.exec(dimacs, CONFIG_ARGS, this.parseConfiguration);
  }

  createDIMACSCommentsForConfiguration (selectedVariables, deselectedVariables) {
    let commentLines = '';

    commentLines += `c v${selectedVariables.length + deselectedVariables.length}`;
    for (const selectedVariable of selectedVariables) {
      commentLines += ` ${selectedVariable}`;
    }
    for (const deselectedVariable of deselectedVariables) {
      commentLines += ` -${deselectedVariable}`;
    }
    commentLines += '\n';

    return commentLines;
  }

  parseConfiguration (output) {
    return {
      status: this.parseConfigurationStatus(output),
      decisions: this.parseConfigurationDecisions(output)
    };
  }

  parseConfigurationStatus (output) {
    const status = output.match(/^s ([A-Z]+)$/m);
    if (!(status && status.length === 2)) {
      throw new Error('Unable to determine configuration status');
    }
    return status[1];
  }

  parseConfigurationDecisions (output) {
    const SEPARATOR = ' ';

    let decisions = output.match(/^v (.*)$/m);
    if (!decisions || decisions.length !== 2) {
      throw new Error('Unable to determine configuration decisions');
    }

    decisions = decisions[1].split(SEPARATOR).map(variableIndex => Number.parseInt(variableIndex));

    return {
      selected: decisions.filter(decision => decision > 0),
      deselected: decisions.filter(decision => decision < 0).map(decision => Math.abs(decision))
    };
  }
}

module.exports = Microsat;
