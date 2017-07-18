const FormulaType = require("glencoe-lib").FormulaType;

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
				return this.execFile(file, args, this.constructor.parseSAT);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	checkDeadFeatures(formulae, args) {
		return new Promise((resolve, reject) => {
			let variables = formulae[FormulaType.VARIABLES];
			if (!variables) {
				reject("No variables found.");
			}

			let dimacs = formulae[FormulaType.DIMACS];
			if (!dimacs) {
				reject("No DIMACS formula found.");
			}

			return Promise.all(this.writeCheckDeadFeaturesFiles(variables, dimacs)).then(files => {
				return Promise.all(this.executeCheckDeadFeaturesFiles(files, args));
			}).then(result => {
				resolve(this.getDeadFeatures(result, variables));
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	writeCheckDeadFeaturesFiles(variables, dimacs) {
		// each Promise creates a DIMACS file with one additional clause
		// for one feature variable that we want to check for being dead
		let dimacsLines = dimacs.split("\n");
		let problemLineSegments = dimacsLines[0].split(" ");
		problemLineSegments[3]++;	// increment number of clauses
		dimacsLines[0] = problemLineSegments.join(" ");
		dimacs = dimacsLines.join("\n");

		let writeFilePromises = [];
		for (let i = 0; i < variables.length; i++) {
			if (!this.constructor.isTseitinVariable(variables[i])) {
				writeFilePromises.push(TempFile.write(`${dimacs}${i + 1} 0\n`));
			}
		}
		return writeFilePromises;
	}

	executeCheckDeadFeaturesFiles(files, args) {
		return files.map(file => {
			return this.execFile(file, args, this.constructor.parseSAT);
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

	checkPossibleConfigurations(formulae, args) {
		return new Promise((resolve, reject) => {
			let dimacs = formulae[FormulaType.DIMACS];
			if (!dimacs) {
				reject("No DIMACS formula found.");
			}

			TempFile.write(dimacs).then(file => {
				return this.execFile(file, args, this.constructor.parseHASHSAT);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	static isTseitinVariable(variable) {
		return variable[0] === "[" && variable[variable.length - 1] === "]";
	}

	static parseSAT(output) {
		const SAT = /\bSATISFIABLE\b/;
		const UNSAT = /\bUNSATISFIABLE\b/;

		if (output.search(SAT) > -1) {
			return true;
		}
		else if (output.search(UNSAT) > -1) {
			return false;
		}
		else {
			throw new Error(Solver.UNABLE_TO_DETERMINE_SAT);
		}
	}

	static parseHASHSAT(output) {	// eslint-disable-line no-unused-vars
		throw new Error(Solver.UNABLE_TO_DETERMINE_HASHSAT);
	}
}

module.exports = DIMACSSolver;
