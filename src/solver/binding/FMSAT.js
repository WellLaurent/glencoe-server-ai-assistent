const Check = require("glencoe-lib").Check;

const DIMACSSolver = require("../DIMACSSolver");

const CMD = "java";
const SAT_ARGS = ["-jar", "/opt/fmSAT.jar"];

class FMSAT extends DIMACSSolver {
	constructor() {
		super("fmSAT", CMD);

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

module.exports = FMSAT;
