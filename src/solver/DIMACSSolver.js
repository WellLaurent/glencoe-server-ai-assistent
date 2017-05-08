const glencoe = require("glencoe-lib");
const FormulaType = glencoe.FormulaType;

const Solver = require("./Solver");
const TempFile = require("../TempFile");

class DIMACSSolver extends Solver {
	constructor(name, cmd) {
		super(name, cmd);
	}

	checkConsistency(formulae, args) {
		return new Promise((resolve, reject) => {
			let dimacs = formulae[FormulaType.DIMACS];
			if (!dimacs) {
				reject("No DIMACS formula found.");
			}

			TempFile.write(dimacs).then(file => {
				return this.execFile(file, args, this.parseOutput);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	checkDeadFeatures(formulae, args) {
		return new Promise((resolve, reject) => {
			let variables = formulae[FormulaType.VARS];
			if (!variables) {
				reject("No variables found.");
			}

			let dimacs = formulae[FormulaType.DIMACS];
			if (!dimacs) {
				reject("No DIMACS formula found.");
			}

			// each writeFilePromise creates a DIMACS file
			// with one additional clause for one variable
			// that we want to check for being dead
			let dimacsLines = dimacs.split("\n");
			let problemLineSegments = dimacsLines[0].split(" ");
			problemLineSegments[3]++;	// increment number of clauses
			dimacsLines[0] = problemLineSegments.join(" ");
			dimacs = dimacsLines.join("\n");

			let writeFilePromises = [];
			for (let i = 1; i <= variables.length; i++) {
				writeFilePromises.push(TempFile.write(`${dimacs}${i} 0\n`));
			}

			return Promise.all(writeFilePromises).then(files => {
				let executePromises = [];
				for (let file of files) {
					executePromises.push(this.execFile(file, args, this.parseOutput));
				}
				return Promise.all(executePromises);
			})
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
		});
	}

	parseOutput(output) {
		const SAT = /\bSATISFIABLE\b/;
		const UNSAT = /\bUNSATISFIABLE\b/;

		if (output.search(SAT) > -1) {
			return true;
		}
		else if (output.search(UNSAT) > -1) {
			return false;
		}
		else {
			throw new Error("Unable to determine if a solution exists.");
		}
	}
}

module.exports = DIMACSSolver;
