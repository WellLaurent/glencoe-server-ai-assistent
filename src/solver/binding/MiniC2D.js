const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaType = glencoe.FormulaType;

const Solver = require("../Solver");
const TempFile = require("../../TempFile");

const CMD = "miniC2D";
const HASHSAT_ARGS = ["--count_models", "-c"];

class MiniC2D extends Solver {
	constructor() {
		super("miniC2D", CMD);

		this.addCheck(Check.POSSIBLECONFIGURATIONS, this.checkPossibleConfigurations);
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
		const COUNT_LINE_PREFIX = "Counting... ";
		const COUNT_LINE_SUFFIX = " models /";

		if (output.includes(COUNT_LINE_PREFIX) && output.includes(COUNT_LINE_SUFFIX)) {
			return parseInt(output.substring(output.search(COUNT_LINE_PREFIX) + COUNT_LINE_PREFIX.length, output.search(COUNT_LINE_SUFFIX)));
		}
		else {
			throw new Error(Solver.UNABLE_TO_DETERMINE_SAT_ASSIGNMENTS_MESSAGE);
		}
	}
}

module.exports = MiniC2D;
