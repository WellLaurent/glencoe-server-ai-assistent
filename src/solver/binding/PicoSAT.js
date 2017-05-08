const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaType = glencoe.FormulaType;

const DIMACSSolver = require("../DIMACSSolver");
const TempFile = require("../../TempFile");

const CMD = "picosat";
const SINGLE_SOLUTION_ARGS = [];
const ALL_SOLUTIONS_ARGS = ["--all", "-n"];

class PicoSAT extends DIMACSSolver {
	constructor() {
		super("PicoSAT", CMD);

		this.addCheck(Check.CONSISTENCY, this.checkConsistency);
		this.addCheck(Check.DEADFEATURES, this.checkDeadFeatures);
		this.addCheck(Check.POSSIBLECONFIGURATIONS, this.checkPossibleConfigurations);
	}

	checkConsistency(formulae) {	// TODO: move to outer function
		return super.checkConsistency(formulae, SINGLE_SOLUTION_ARGS);
	}

	checkDeadFeatures(formulae) {
		return super.checkDeadFeatures(formulae, SINGLE_SOLUTION_ARGS);
	}

	checkPossibleConfigurations(formulae) {
		return new Promise((resolve, reject) => {
			let dimacs = formulae[FormulaType.DIMACS];
			if (!dimacs) {
				reject("No DIMACS formula found.");
			}

			TempFile.write(dimacs).then(file => {
				return this.execFile(file, ALL_SOLUTIONS_ARGS, this.parseAllSolutionsOutput);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	parseAllSolutionsOutput(output) {
		const SOLUTIONS_LINE_PREFIX = "s SOLUTIONS ";

		if (output.includes(SOLUTIONS_LINE_PREFIX)) {
			return parseInt(output.substring(output.search(SOLUTIONS_LINE_PREFIX) + SOLUTIONS_LINE_PREFIX.length));
		}
		else {
			throw new Error("Unable to determine the number of solutions.");
		}
	}
}

module.exports = PicoSAT;
