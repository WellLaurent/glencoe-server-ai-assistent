const FormulaField = require("glencoe-lib").FormulaField;

const Solver = require("./Solver");
const SPASS = require("./binding/SPASS");

const spassSolver = new SPASS();

class SATSolver extends Solver {
	checkConsistency(formulae, args) {
		let dimacs = formulae[FormulaField.DIMACS];
		if (!dimacs) {
			return Promise.reject(Solver.DIMACS_NOT_FOUND);
		}

		return this.exec(dimacs, args);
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

	checkConjectures(formulae, args) {
		let spass = formulae[FormulaField.SPASS];
		if (!spass) {
			return Promise.reject(Solver.SPASS_NOT_FOUND);
		}

		let conjectures = formulae[FormulaField.CONJECTURES];
		if (!conjectures) {
			return Promise.reject(Solver.CONJECTURES_NOT_FOUND);
		}

		let spassFileContents = spassSolver.getConjectureFileContents(spass, conjectures);

		return spassSolver.toDIMACSMultiple(Array.from(spassFileContents.values())).then(dimacsFileContents => {
			return super.checkConjectures(dimacsFileContents, Array.from(spassFileContents.keys()), args);
		});
	}

	getConjectureFileContent(dimacs, conjecture) {
		let dimacsLines = dimacs.split("\n");
		let problemLineSegments = dimacsLines[0].split(" ");
		problemLineSegments[3]++;	// increment number of clauses
		dimacsLines[0] = problemLineSegments.join(" ");
		dimacs = dimacsLines.join("\n");
		return `${dimacs}${conjecture} 0\n`;
	}

	checkCommonFeatures(formulae, args) {
		// VARIABLE_PLACEHOLDER is common iff and(cnf,not(VARIABLE_PLACEHOLDER)) -> UNSAT,
		// i.e. there is no satisfying assignment in which VARIABLE_PLACEHOLDER is false
		return this.checkConjectureForEachVariable(formulae, `-${Solver.VARIABLE_PLACEHOLDER}`, args);
	}

	checkDeadFeatures(formulae, args) {
		// VARIABLE_PLACEHOLDER is dead iff and(cnf,VARIABLE_PLACEHOLDER) -> UNSAT,
		// i.e. there is no satisfying assignment in which VARIABLE_PLACEHOLDER is true
		return this.checkConjectureForEachVariable(formulae, Solver.VARIABLE_PLACEHOLDER, args);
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

		return super.checkConjectureForEachVariable(dimacs, conjectureTemplate, variables, args);
	}

	checkAtomicSets(formulae, args) {
		let spass = formulae[FormulaField.SPASS];
		if (!spass) {
			return Promise.reject(Solver.SPASS_NOT_FOUND);
		}

		let variables = formulae[FormulaField.VARIABLES];
		if (!variables) {
			return Promise.reject(Solver.VARIABLES_NOT_FOUND);
		}

		let spassFileContents = spassSolver.getEquivalentVariablesConjectureFileContents(spass, variables);

		return spassSolver.toDIMACSMultiple(Array.from(spassFileContents.values())).then(dimacsFileContents => {
			return super.checkAtomicSets(dimacsFileContents, Array.from(spassFileContents.keys()), variables, args);
		});
	}

	checkPossibleConfigurations(formulae, args) {
		let dimacs = formulae[FormulaField.DIMACS];
		if (!dimacs) {
			return Promise.reject(Solver.DIMACS_NOT_FOUND);
		}

		return this.exec(dimacs, args, this.parseSHARPSAT);
	}
}

module.exports = SATSolver;
