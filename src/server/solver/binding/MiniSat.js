const Analysis = require('../../../lib/glencoe-lib').Analysis;

const SATSolver = require('../SATSolver');

const CMD = 'minisat';
const SAT_ARGS = ['-verb=0'];

class MiniSat extends SATSolver {
  constructor () {
    super('MiniSat', CMD);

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
}

module.exports = MiniSat;
