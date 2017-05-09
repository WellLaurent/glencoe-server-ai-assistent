const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaType = glencoe.FormulaType;

const DIMACSSolver = require("../DIMACSSolver");
const TempFile = require("../../TempFile");

const CMD = "clasp";
const SINGLE_SOLUTION_ARGS = ["--verbose=0"];
const ALL_SOLUTIONS_ARGS = SINGLE_SOLUTION_ARGS.concat(["--models=0"]);

class Clasp extends DIMACSSolver {
	constructor() {
		super("clasp", CMD);

		this.addCheck(Check.CONSISTENCY, this.checkConsistency);
		this.addCheck(Check.DEADFEATURES, this.checkDeadFeatures);
		this.addCheck(Check.POSSIBLECONFIGURATIONS, this.checkPossibleConfigurations);
	}

	checkConsistency(formulae) {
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
				return this.spawnFile(file, ALL_SOLUTIONS_ARGS, this.parseAllSolutionsOutput);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	parseAllSolutionsOutput(output) {
		const SAT = "SATISFIABLE";

		if (output.includes(SAT)) {
			return (output.match(/v/g) || []).length;
		}
		else {
			throw new Error(DIMACSSolver.UNABLE_TO_DETERMINE_SAT_ASSIGNMENTS_MESSAGE);
		}
	}
}

module.exports = Clasp;
