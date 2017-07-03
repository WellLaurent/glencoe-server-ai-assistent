const glencoe = require("glencoe-lib");
const Check = glencoe.Check;

const DIMACSSolver = require("../DIMACSSolver");

const CMD = "glucose";
const SAT_ARGS = ["-verb=0"];

class Glucose extends DIMACSSolver {
	constructor() {
		super("Glucose", CMD);

		this.addCheck(Check.CONSISTENCY, this.checkConsistency);
		this.addCheck(Check.DEADFEATURES, this.checkDeadFeatures);
	}

	checkConsistency(formulae) {
		return super.checkConsistency(formulae, SAT_ARGS);
	}

	checkDeadFeatures(formulae) {
		return super.checkDeadFeatures(formulae, SAT_ARGS);
	}
}

module.exports = Glucose;
