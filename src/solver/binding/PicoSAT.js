const BigNumber = require("bignumber.js");

const Check = require("glencoe-lib").Check;

const SATSolver = require("../SATSolver");

const CMD = "picosat";
const SAT_ARGS = [];
const SHARPSAT_ARGS = ["--all", "-n"];

class PicoSAT extends SATSolver {
	constructor() {
		super("PicoSAT", CMD);

		this.addCheck(Check.CONSISTENCY, this.checkConsistency);
		this.addCheck(Check.CONJECTURES, this.checkConjectures);
		this.addCheck(Check.COMMONFEATURES, this.checkCommonFeatures);
		this.addCheck(Check.DEADFEATURES, this.checkDeadFeatures);
		this.addCheck(Check.ATOMICSETS, this.checkAtomicSets);
		this.addCheck(Check.POSSIBLECONFIGURATIONS, this.checkPossibleConfigurations);
	}

	checkConsistency(formulae) {
		return super.checkConsistency(formulae, SAT_ARGS);
	}

	checkConjectures(formulae) {
		return super.checkConjectures(formulae, SAT_ARGS);
	}

	checkCommonFeatures(formulae) {
		return super.checkCommonFeatures(formulae, SAT_ARGS);
	}

	checkDeadFeatures(formulae) {
		return super.checkDeadFeatures(formulae, SAT_ARGS);
	}

	checkAtomicSets(formulae) {
		return super.checkAtomicSets(formulae, SAT_ARGS);
	}

	checkPossibleConfigurations(formulae) {
		return super.checkPossibleConfigurations(formulae, SHARPSAT_ARGS);
	}

	parseSHARPSAT(output) {
		const SOLUTIONS_LINE_PREFIX = "s SOLUTIONS ";

		if (output.includes(SOLUTIONS_LINE_PREFIX)) {
			return new BigNumber(output.substring(output.search(SOLUTIONS_LINE_PREFIX) + SOLUTIONS_LINE_PREFIX.length));
		}
		else {
			return super.parseSHARPSAT(output);
		}
	}
}

module.exports = PicoSAT;
