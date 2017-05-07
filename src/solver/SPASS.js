const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaType = glencoe.FormulaType;

const Solver = require("./Solver");
const TempFile = require("../TempFile");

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
				this.execFile(file, SINGLE_SOLUTION_ARGS, this.parseOutput).then(result => {
					resolve(result);
				}).catch(reason => {
					reject(reason);
				});
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	checkDeadFeatures(formulae) {
		return new Promise((resolve, reject) => {
			let variables = formulae[FormulaType.VARS];
			if (!variables) {
				reject("No variables found.");
			}

			let spass = formulae[FormulaType.SPASS];
			if (!spass) {
				reject("No SPASS formula found.");
			}

			// each writeFilePromise creates a SPASS file
			// with one additional formula in the list of conjectures
			// for one variable that we want to check for being dead
			let insertPos = spass.indexOf("end_problem.");
			let writeFilePromises = [];
			for (let i = 0; i < variables.length; i++) {
				let conjectures = `list_of_formulae(conjectures).\nformula(not(${i + 1})).\nend_of_list.\n`;
				writeFilePromises.push(TempFile.write(spass.substring(0, insertPos) + conjectures + spass.substring(insertPos)));
			}

			return Promise.all(writeFilePromises)
				.then(files => {
					let executePromises = [];
					for (let file of files) {
						executePromises.push(this.execFile(file, SINGLE_SOLUTION_ARGS, this.parseOutput));
					}

					return Promise.all(executePromises)
						.then(result => {
							let deadFeatures = [];
							for (let i = 0; i < result.length; i++) {
								if (result[i] === false) {
									deadFeatures.push(variables[i]);
								}
							}
							resolve(deadFeatures);
						})
						.catch(reason => {
							reject(reason);
						});
				})
				.catch(reason => {
					reject(reason);
				});
		});
	}

	parseOutput(output) {
		return output.includes("SPASS beiseite: Completion found.");
	}
}

module.exports = SPASS;
