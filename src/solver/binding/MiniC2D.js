const bigInt = require("big-integer");

const Check = require("glencoe-lib").Check;

const DIMACSSolver = require("../DIMACSSolver");

const CMD = "miniC2D";
const SHARPSAT_ARGS = ["--count_models", "--in_memory", "-c"];

class MiniC2D extends DIMACSSolver {
	constructor() {
		super("miniC2D", CMD);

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
		const COUNT_LINE_PREFIX = "Counting... ";
		const COUNT_LINE_SUFFIX = " models /";

		if (output.includes(COUNT_LINE_PREFIX) && output.includes(COUNT_LINE_SUFFIX)) {
			return bigInt(output.substring(output.search(COUNT_LINE_PREFIX) + COUNT_LINE_PREFIX.length, output.search(COUNT_LINE_SUFFIX)));
		}
		else {
			return super.parseSHARPSAT(output);
		}
	}
}

module.exports = MiniC2D;
