const FormulaField = require("glencoe-lib").FormulaField;

const Solver = require("./Solver");
const TempFile = require("./TempFile");

class SATSolver extends Solver {
	checkConsistency(formulae, args) {
		return new Promise((resolve, reject) => {
			let dimacs = formulae[FormulaField.DIMACS];
			if (!dimacs) {
				reject(SATSolver.DIMACS_NOT_FOUND);
			}

			this.writeFile(dimacs).then(file => {
				return this.execFile(file, args);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	checkConjectures(formulae, args) {
		return new Promise((resolve, reject) => {
			let variables = formulae[FormulaField.VARIABLES];
			if (!variables) {
				reject("No variables found.");
			}

			let conjectures = formulae[FormulaField.CONJECTURES];	// TODO: convert to DIMACS!
			if (!conjectures) {
				reject("No conjectures found.");
			}

			let dimacs = formulae[FormulaField.DIMACS];
			if (!dimacs) {
				reject(SATSolver.DIMACS_NOT_FOUND);
			}

			let writeFilePromises = this.writeFilesForAllConjectures(dimacs, conjectures);

			return Promise.all(Array.from(writeFilePromises.values())).then(files => {
				return Promise.all(this.execFiles(files, args));
			}).then(result => {
				resolve(this.getConfirmedConjectures(result, Array.from(writeFilePromises.keys())));
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	checkCommonFeatures(formulae, args) {
		// VARIABLE_PLACEHOLDER is common iff and(cnf,not(VARIABLE_PLACEHOLDER)) -> UNSAT,
		// i.e. there is no satisfying assignment in which VARIABLE_PLACEHOLDER is false
		return this.checkConjectureForAllVariables(formulae, `-${Solver.VARIABLE_PLACEHOLDER}`, args);
	}

	checkDeadFeatures(formulae, args) {
		// VARIABLE_PLACEHOLDER is dead iff and(cnf,VARIABLE_PLACEHOLDER) -> UNSAT,
		// i.e. there is no satisfying assignment in which VARIABLE_PLACEHOLDER is true
		return this.checkConjectureForAllVariables(formulae, `${Solver.VARIABLE_PLACEHOLDER}`, args);
	}

	checkConjectureForAllVariables(formulae, conjectureTemplate, args) {
		return new Promise((resolve, reject) => {
			let variables = formulae[FormulaField.VARIABLES];
			if (!variables) {
				reject("No variables found.");
			}

			let dimacs = formulae[FormulaField.DIMACS];
			if (!dimacs) {
				reject(SATSolver.DIMACS_NOT_FOUND);
			}

			return Promise.all(this.writeFilesForAllVariables(dimacs, variables, conjectureTemplate)).then(files => {
				return Promise.all(this.execFiles(files, args));
			}).then(result => {
				resolve(this.getVariablesWithConfirmedConjecture(result, variables));
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	checkPossibleConfigurations(formulae, args) {
		return new Promise((resolve, reject) => {
			let dimacs = formulae[FormulaField.DIMACS];
			if (!dimacs) {
				reject(SATSolver.DIMACS_NOT_FOUND);
			}

			this.writeFile(dimacs).then(file => {
				return this.execFile(file, args, this.parseSHARPSAT);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	writeFile(dimacs, conjecture = null) {
		let fileContent;

		if (conjecture) {
			let dimacsLines = dimacs.split("\n");
			let problemLineSegments = dimacsLines[0].split(" ");
			problemLineSegments[3]++;	// increment number of clauses
			dimacsLines[0] = problemLineSegments.join(" ");
			dimacs = dimacsLines.join("\n");

			fileContent = `${dimacs}${conjecture} 0\n`;
		}
		else {
			fileContent = dimacs;
		}

		console.log(fileContent);

		return TempFile.write(fileContent);
	}

	parseSAT(output) {
		const SAT = /\bSATISFIABLE\b/;
		const UNSAT = /\bUNSATISFIABLE\b/;

		if (output.search(SAT) > -1) {
			return true;
		}
		else if (output.search(UNSAT) > -1) {
			return false;
		}
		else {
			return super.parseSAT(output);
		}
	}
}

SATSolver.DIMACS_NOT_FOUND = "No DIMACS formula found.";

module.exports = SATSolver;
