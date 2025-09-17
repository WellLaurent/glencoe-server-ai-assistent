const BigNumber = require('bignumber.js');

const glencoe = require('../../../lib/glencoe-lib');
const Analysis = glencoe.Analysis;
const FormulaField = glencoe.FormulaField;

const SATSolver = require('../SATSolver');

const CMD = 'clasp';
const SAT_ARGS = ['--verbose=0'];
const SHARPSAT_ARGS = SAT_ARGS.concat(['--models=0']);

class Clasp extends SATSolver {
  constructor () {
    super('clasp', CMD);

    this.addAnalysis(Analysis.CONSISTENCY, this.checkConsistency);
    this.addAnalysis(Analysis.CONJECTURES, this.checkConjectures);
    this.addAnalysis(Analysis.COMMONFEATURES, this.checkCommonFeatures);
    this.addAnalysis(Analysis.DEADFEATURES, this.checkDeadFeatures);
    this.addAnalysis(Analysis.ATOMICSETS, this.checkAtomicSets);
    this.addAnalysis(Analysis.POSSIBLECONFIGURATIONS, this.checkPossibleConfigurations);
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

  checkPossibleConfigurations (formulae) {
    const dimacs = formulae[FormulaField.DIMACS];
    if (!dimacs) {
      return Promise.reject(SATSolver.DIMACS_NOT_FOUND);
    }

    return this.spawn(dimacs, SHARPSAT_ARGS, this.parseSHARPSAT);
  }

  parseSHARPSAT (output) {
    const SAT = 'SATISFIABLE';

    if (output.includes(SAT)) {
      return new BigNumber((output.match(/0$/gm) || []).length);
    } else {
      return super.parseSHARPSAT(output);
    }
  }
}

module.exports = Clasp;
