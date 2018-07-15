const FormulaField = require("glencoe-lib").FormulaField;

const Solver = require("./Solver");
const TempFile = require("./TempFile");

const VARIABLE = "{*VARIABLE*}";

class DIMACSSolver extends Solver {
	constructor(name, cmd) {
		super(name, cmd);
	}

	checkConsistency(formulae, args) {
		return new Promise((resolve, reject) => {
			let dimacs = formulae[FormulaField.DIMACS] || formulae[FormulaField.DIMACS_TSEITIN];
			if (!dimacs) {
				reject("No DIMACS formula found.");
			}

			TempFile.write(dimacs).then(file => {
				return this.execFile(file, args);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	checkCommonFeatures(formulae, args) {
		return this.checkConjectureForAllVariables(formulae, args, `-${VARIABLE}`);
	}

	checkDeadFeatures(formulae, args) {
		return this.checkConjectureForAllVariables(formulae, args, `${VARIABLE}`);
	}

	checkConjectureForAllVariables(formulae, args, conjecture) {
		return new Promise((resolve, reject) => {
			let variables = formulae[FormulaField.VARIABLES];
			if (!variables) {
				reject("No variables found.");
			}

			let dimacs = formulae[FormulaField.DIMACS] || formulae[FormulaField.DIMACS_TSEITIN];
			if (!dimacs) {
				reject("No DIMACS formula found.");
			}

			return Promise.all(this.writeFiles(variables, dimacs, conjecture)).then(files => {
				return Promise.all(this.execFiles(files, args));
			}).then(result => {
				resolve(this.getVariablesAssignedFalse(result, variables));
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	writeFiles(variables, dimacs, conjecture) {
		let dimacsLines = dimacs.split("\n");
		let problemLineSegments = dimacsLines[0].split(" ");
		problemLineSegments[3]++;	// increment number of clauses
		dimacsLines[0] = problemLineSegments.join(" ");
		dimacs = dimacsLines.join("\n");

		let writeFilePromises = [];
		for (let i = 0; i < variables.length; i++) {
			writeFilePromises.push(TempFile.write(`${dimacs}${conjecture.replace(VARIABLE, i + 1)} 0\n`));
		}
		return writeFilePromises;
	}

	checkPossibleConfigurations(formulae, args) {
		return new Promise((resolve, reject) => {
			let dimacs = formulae[FormulaField.DIMACS] || formulae[FormulaField.DIMACS_TSEITIN];
			if (!dimacs) {
				reject("No DIMACS formula found.");
			}

			TempFile.write(dimacs).then(file => {
				return this.execFile(file, args, this.parseSHARPSAT);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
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

	parseSHARPSAT(output) {	// eslint-disable-line no-unused-vars
		throw new Error("Unable to determine the number of satisfying assignments.");
	}
}

module.exports = DIMACSSolver;
