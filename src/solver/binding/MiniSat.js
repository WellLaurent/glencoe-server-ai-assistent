const Check = require("glencoe-lib").Check;

const SATSolver = require("../SATSolver");

const CMD = "minisat";
const SAT_ARGS = ["-verb=0"];

class MiniSat extends SATSolver {
	constructor() {
		super("MiniSat", CMD);

		this.addCheck(Check.CONSISTENCY, this.checkConsistency);
		this.addCheck(Check.CONJECTURES, this.checkConjectures);
		this.addCheck(Check.COMMONFEATURES, this.checkCommonFeatures);
		this.addCheck(Check.DEADFEATURES, this.checkDeadFeatures);
		this.addCheck(Check.ATOMICSETS, this.checkAtomicSets);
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
}

module.exports = MiniSat;
