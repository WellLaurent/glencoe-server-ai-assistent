const BigNumber = require("bignumber.js");

const Check = require("glencoe-lib").Check;

const SharpSATSolver = require("../SharpSATSolver");

const CMD = "miniC2D";
const SHARPSAT_ARGS = ["--count_models", "-m", "4", "--in_memory", "-c"];

class MiniC2D extends SharpSATSolver {
	constructor() {
		super("miniC2D", CMD);

		this.addCheck(Check.CONSISTENCY, this.checkConsistency);
		this.addCheck(Check.CONJECTURES, this.checkConjectures);
		this.addCheck(Check.COMMONFEATURES, this.checkCommonFeatures);
		this.addCheck(Check.UNIQUEFEATURES, this.checkUniqueFeatures);
		this.addCheck(Check.DEADFEATURES, this.checkDeadFeatures);
		this.addCheck(Check.ATOMICSETS, this.checkAtomicSets);
		this.addCheck(Check.POSSIBLECONFIGURATIONS, this.checkPossibleConfigurations);
		this.addCheck(Check.COMMONALITIES, this.checkCommonalities);
	}

	checkConsistency(formulae) {
		return super.checkConsistency(formulae, SHARPSAT_ARGS);
	}

	checkConjectures(formulae) {
		return super.checkConjectures(formulae, SHARPSAT_ARGS);
	}

	checkCommonFeatures(formulae) {
		return super.checkCommonFeatures(formulae, SHARPSAT_ARGS);
	}

	checkUniqueFeatures(formulae) {
		return super.checkUniqueFeatures(formulae, SHARPSAT_ARGS);
	}

	checkDeadFeatures(formulae) {
		return super.checkDeadFeatures(formulae, SHARPSAT_ARGS);
	}

	checkAtomicSets(formulae) {
		return super.checkAtomicSets(formulae, SHARPSAT_ARGS);
	}

	checkPossibleConfigurations(formulae) {
		return super.checkPossibleConfigurations(formulae, SHARPSAT_ARGS);
	}

	parseSHARPSAT(output) {
		const COUNT_LINE_PREFIX = "Counting... ";
		const COUNT_LINE_SUFFIX = " models /";

		if (output.includes(COUNT_LINE_PREFIX) && output.includes(COUNT_LINE_SUFFIX)) {
			return new BigNumber(output.substring(output.search(COUNT_LINE_PREFIX) + COUNT_LINE_PREFIX.length, output.search(COUNT_LINE_SUFFIX)));
		}
		else {
			return super.parseSHARPSAT(output);
		}
	}

	checkCommonalities(formulae) {
		return super.checkCommonalities(formulae, SHARPSAT_ARGS);
	}
}

module.exports = MiniC2D;
