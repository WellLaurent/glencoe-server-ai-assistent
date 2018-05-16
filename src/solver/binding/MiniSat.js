const Check = require("glencoe-lib").Check;

const DIMACSSolver = require("../DIMACSSolver");

const CMD = "minisat";
const SAT_ARGS = ["-verb=0"];

class MiniSat extends DIMACSSolver {
	constructor() {
		super("MiniSat", CMD);

		this.addCheck(Check.CONSISTENCY, this.checkConsistency);
		this.addCheck(Check.COMMONFEATURES, this.checkCommonFeatures);
		this.addCheck(Check.DEADFEATURES, this.checkDeadFeatures);
	}

	checkConsistency(formulae) {
		return super.checkConsistency(formulae, SAT_ARGS);
	}

	checkCommonFeatures(formulae) {
		return super.checkCommonFeatures(formulae, SAT_ARGS);
	}

	checkDeadFeatures(formulae) {
		return super.checkDeadFeatures(formulae, SAT_ARGS);
	}
}

module.exports = MiniSat;
