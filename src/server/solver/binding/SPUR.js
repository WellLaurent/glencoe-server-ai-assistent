const BigNumber = require('bignumber.js');

const Analysis = require('../../../lib/glencoe-lib').Analysis;

const SharpSATSolver = require('../SharpSATSolver');

const CMD = 'spur';
const SHARPSAT_ARGS = ['-count-only', '-cnf'];

class SPUR extends SharpSATSolver {
  constructor () {
    super('SPUR', CMD);

    this.addAnalysis(Analysis.CONSISTENCY, this.checkConsistency);
    this.addAnalysis(Analysis.CONJECTURES, this.checkConjectures);
    this.addAnalysis(Analysis.COMMONFEATURES, this.checkCommonFeatures);
    this.addAnalysis(Analysis.UNIQUEFEATURES, this.checkUniqueFeatures);
    this.addAnalysis(Analysis.DEADFEATURES, this.checkDeadFeatures);
    this.addAnalysis(Analysis.ATOMICSETS, this.checkAtomicSets);
    this.addAnalysis(Analysis.POSSIBLECONFIGURATIONS, this.checkPossibleConfigurations);
    this.addAnalysis(Analysis.COMMONALITIES, this.checkCommonalities);
  }

  checkConsistency (formulae) {
    return super.checkConsistency(formulae, SHARPSAT_ARGS);
  }

  checkConjectures (formulae) {
    return super.checkConjectures(formulae, SHARPSAT_ARGS);
  }

  checkCommonFeatures (formulae) {
    return super.checkCommonFeatures(formulae, SHARPSAT_ARGS);
  }

  checkUniqueFeatures (formulae) {
    return super.checkUniqueFeatures(formulae, SHARPSAT_ARGS);
  }

  checkDeadFeatures (formulae) {
    return super.checkDeadFeatures(formulae, SHARPSAT_ARGS);
  }

  checkAtomicSets (formulae) {
    return super.checkAtomicSets(formulae, SHARPSAT_ARGS);
  }

  checkPossibleConfigurations (formulae) {
    return super.checkPossibleConfigurations(formulae, SHARPSAT_ARGS);
  }

  parseSHARPSAT (output) {
    const COUNT_TITLE = '# solutions';

    if (output.includes(COUNT_TITLE)) {
      const count = output.match(new RegExp(`${COUNT_TITLE}.*[^](.+)[^]`));
      if (!(count && count.length === 2)) {
        return super.parseSHARPSAT(output);
      }

      return new BigNumber(count[1]);
    } else {
      return super.parseSHARPSAT(output);
    }
  }

  checkCommonalities (formulae) {
    return super.checkCommonalities(formulae, SHARPSAT_ARGS);
  }
}

module.exports = SPUR;
