const FormulaField = require("glencoe-lib").FormulaField;

const Solver = require("./Solver");

class SATSolver extends Solver {
	checkConsistency(formulae, args) {
		let dimacs = formulae[FormulaField.DIMACS];
		if (!dimacs) {
			return Promise.reject(Solver.DIMACS_NOT_FOUND);
		}

		return this.exec(dimacs, args);
	}

	checkCommonFeatures(formulae, args) {
		// VARIABLE_PLACEHOLDER is common iff and(cnf,not(VARIABLE_PLACEHOLDER)) -> UNSAT,
		// i.e. there is no satisfying assignment in which VARIABLE_PLACEHOLDER is false
		return this.checkConjectureForEachVariable(formulae, `-${Solver.VARIABLE_PLACEHOLDER}`, args);
	}

	checkDeadFeatures(formulae, args) {
		// VARIABLE_PLACEHOLDER is dead iff and(cnf,VARIABLE_PLACEHOLDER) -> UNSAT,
		// i.e. there is no satisfying assignment in which VARIABLE_PLACEHOLDER is true
		return this.checkConjectureForEachVariable(formulae, `${Solver.VARIABLE_PLACEHOLDER}`, args);
	}

	checkConjectureForEachVariable(formulae, conjectureTemplate, args) {
		let dimacs = formulae[FormulaField.DIMACS];
		if (!dimacs) {
			return Promise.reject(Solver.DIMACS_NOT_FOUND);
		}

		let variables = formulae[FormulaField.VARIABLES];
		if (!variables) {
			return Promise.reject(Solver.VARIABLES_NOT_FOUND);
		}

		return Promise.all(this.writeFileForEachVariable(dimacs, variables, conjectureTemplate)).then(files => {
			return Promise.all(this.execFiles(files, args));
		}).then(result => {
			return Promise.resolve(this.getVariablesWithConfirmedConjecture(result, variables));
		});
	}

	checkPossibleConfigurations(formulae, args) {
		let dimacs = formulae[FormulaField.DIMACS];
		if (!dimacs) {
			return Promise.reject(Solver.DIMACS_NOT_FOUND);
		}

		return this.exec(dimacs, args, this.parseSHARPSAT);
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

		return super.writeFile(fileContent);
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

module.exports = SATSolver;
