const glencoe = require("glencoe-lib");
const Check = glencoe.Check;

const DIMACSSolver = require("../DIMACSSolver");

const CMD = "maplecomsps";
const SINGLE_SOLUTION_ARGS = ["-verb=0"];

class MapleCOMSPS extends DIMACSSolver {
	constructor() {
		super("MapleCOMSPS", CMD);

		this.addCheck(Check.CONSISTENCY, this.checkConsistency);
		this.addCheck(Check.DEADFEATURES, this.checkDeadFeatures);
	}

	checkConsistency(formulae) {
		return super.checkConsistency(formulae, SINGLE_SOLUTION_ARGS);
	}

	checkDeadFeatures(formulae) {
		return super.checkDeadFeatures(formulae, SINGLE_SOLUTION_ARGS);
	}
}

module.exports = MapleCOMSPS;
