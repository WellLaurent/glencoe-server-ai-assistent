const bigInt = require("big-integer");

const Check = require("glencoe-lib").Check;

const DIMACSSolver = require("../DIMACSSolver");

const CMD = "sharpSAT";
const SHARPSAT_ARGS = [];

class SharpSAT extends DIMACSSolver {
	constructor() {
		super("sharpSAT", CMD);

		this.addCheck(Check.CONSISTENCY, this.checkConsistency);
		this.addCheck(Check.COMMONFEATURES, this.checkCommonFeatures);
		this.addCheck(Check.DEADFEATURES, this.checkDeadFeatures);
		this.addCheck(Check.POSSIBLECONFIGURATIONS, this.checkPossibleConfigurations);
	}

	checkConsistency(formulae) {
		return super.checkConsistency(formulae, SHARPSAT_ARGS);
	}

	checkCommonFeatures(formulae) {
		return super.checkCommonFeatures(formulae, SHARPSAT_ARGS);
	}

	checkDeadFeatures(formulae) {
		return super.checkDeadFeatures(formulae, SHARPSAT_ARGS);
	}

	checkPossibleConfigurations(formulae) {
		return super.checkPossibleConfigurations(formulae, SHARPSAT_ARGS);
	}

	parseSAT(output) {
		try {
			return this.parseSHARPSAT(output) > 0;
		}
		catch (error) {
			return super.parseSAT(output);
		}
	}

	parseSHARPSAT(output) {
		let matches = output.match(/# solutions.*[^](.*)$/m);
		if (matches && matches.length > 1) {
			return bigInt(matches[1]);
		}
		else {
			return super.parseSHARPSAT(output);
		}
	}
}

module.exports = SharpSAT;
