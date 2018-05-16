const Check = require("glencoe-lib").Check;

const DIMACSSolver = require("../DIMACSSolver");

const CMD = "cryptominisat5";
const SAT_ARGS = ["--verb=0"];

class CryptoMiniSat extends DIMACSSolver {
	constructor() {
		super("CryptoMiniSat", CMD);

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

module.exports = CryptoMiniSat;
