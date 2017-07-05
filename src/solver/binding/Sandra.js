const glencoe = require("glencoe-lib");
const Check = glencoe.Check;

const DIMACSSolver = require("../DIMACSSolver");

const CMD = "java";
const SINGLE_SOLUTION_ARGS = ["-jar", "/Users/anna/Desktop/sandra.jar"];

class Sandra extends DIMACSSolver {
	constructor() {
		super("Sandra", CMD);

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

module.exports = Sandra;
