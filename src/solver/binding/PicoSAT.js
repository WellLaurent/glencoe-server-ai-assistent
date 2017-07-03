const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaType = glencoe.FormulaType;

const DIMACSSolver = require("../DIMACSSolver");
const TempFile = require("../../TempFile");

const CMD = "picosat";
const SAT_ARGS = [];
const HASHSAT_ARGS = ["--all", "-n"];

class PicoSAT extends DIMACSSolver {
	constructor() {
		super("PicoSAT", CMD);

		this.addCheck(Check.CONSISTENCY, this.checkConsistency);
		this.addCheck(Check.DEADFEATURES, this.checkDeadFeatures);
		this.addCheck(Check.POSSIBLECONFIGURATIONS, this.checkPossibleConfigurations);
	}

	checkConsistency(formulae) {
		return super.checkConsistency(formulae, SAT_ARGS);
	}

	checkDeadFeatures(formulae) {
		return super.checkDeadFeatures(formulae, SAT_ARGS);
	}

	checkPossibleConfigurations(formulae) {
		return new Promise((resolve, reject) => {
			let dimacs = formulae[FormulaType.DIMACS];
			if (!dimacs) {
				reject("No DIMACS formula found.");
			}

			TempFile.write(dimacs).then(file => {
				return this.execFile(file, HASHSAT_ARGS, this.parseHASHSAT);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	parseHASHSAT(output) {
		const SOLUTIONS_LINE_PREFIX = "s SOLUTIONS ";

		if (output.includes(SOLUTIONS_LINE_PREFIX)) {
			return parseInt(output.substring(output.search(SOLUTIONS_LINE_PREFIX) + SOLUTIONS_LINE_PREFIX.length));
		}
		else {
			throw new Error(DIMACSSolver.UNABLE_TO_DETERMINE_SAT_ASSIGNMENTS_MESSAGE);
		}
	}
}

module.exports = PicoSAT;
