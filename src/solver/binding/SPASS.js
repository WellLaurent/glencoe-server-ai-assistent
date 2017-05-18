const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaType = glencoe.FormulaType;

const Solver = require("../Solver");
const TempFile = require("../../TempFile");

const CMD = "SPASS";
const SINGLE_SOLUTION_ARGS = ["-DocProof"];

class SPASS extends Solver {
	constructor() {
		super("SPASS", CMD);

		this.addCheck(Check.CONSISTENCY, this.checkConsistency);
		this.addCheck(Check.DEADFEATURES, this.checkDeadFeatures);
	}

	checkConsistency(formulae) {
		return new Promise((resolve, reject) => {
			let spass = formulae[FormulaType.SPASS];
			if (!spass) {
				reject("No SPASS formula found.");
			}

			TempFile.write(spass).then(file => {
				return this.execFile(file, SINGLE_SOLUTION_ARGS, this.parseOutput);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	checkDeadFeatures(formulae) {
		return new Promise((resolve, reject) => {
			let variables = formulae[FormulaType.VARIABLES];
			if (!variables) {
				reject("No variables found.");
			}

			let spass = formulae[FormulaType.SPASS];
			if (!spass) {
				reject("No SPASS formula found.");
			}

			return Promise.all(this.writeCheckDeadFeaturesFiles(variables, spass)).then(files => {
				return Promise.all(this.executeCheckDeadFeaturesFiles(files));
			}).then(result => {
				resolve(this.getDeadFeatures(result, variables));
			})
			.catch(reason => {
				reject(reason);
			});
		});
	}

	parseOutput(output) {
		const SAT = "SPASS beiseite: Completion found.";
		const UNSAT = "SPASS beiseite: Proof found.";

		if (output.includes(SAT)) {
			return true;
		}
		else if (output.includes(UNSAT)) {
			return false;
		}
		else {
			throw new Error(Solver.UNABLE_TO_DETERMINE_SAT_MESSAGE);
		}
	}

	writeCheckDeadFeaturesFiles(variables, spass) {
		// each Promise creates a SPASS file with one additional formula in the
		// list of conjectures for one variable that we want to check for being dead
		let insertPos = spass.indexOf("end_problem.");
		let writeFilePromises = [];
		for (let i = 0; i < variables.length; i++) {
			let conjectures = `list_of_formulae(conjectures).\nformula(not(${i + 1})).\nend_of_list.\n`;
			writeFilePromises.push(TempFile.write(spass.substring(0, insertPos) + conjectures + spass.substring(insertPos)));
		}
		return writeFilePromises;
	}

	executeCheckDeadFeaturesFiles(files) {
		return files.map(file => {
			return this.execFile(file, SINGLE_SOLUTION_ARGS, this.parseOutput);
		});
	}

	getDeadFeatures(results, variables) {
		let deadFeatures = [];
		for (let i = 0; i < results.length; i++) {
			if (results[i] === false) {
				deadFeatures.push(variables[i]);
			}
		}
		return deadFeatures;
	}
}

module.exports = SPASS;
