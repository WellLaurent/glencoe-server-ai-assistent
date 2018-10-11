const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaField = glencoe.FormulaField;

const Solver = require("../Solver");
const TempFile = require("../TempFile");

const CMD = "SPASS";
const SAT_ARGS = [];
const CNF_SAT_ARGS = ["-Flotter"];
const CNF_SHARPSAT_ARGS = CNF_SAT_ARGS.concat(["-CNFRenaming=0"]);

const VARIABLE = "{*VARIABLE*}";

class SPASS extends Solver {
	constructor(timeout) {
		super("SPASS", CMD);

		this.timeout = (timeout / 1000) * 1.1;

		this.addCheck(Check.CONSISTENCY, this.checkConsistency);
		this.addCheck(Check.COMMONFEATURES, this.checkCommonFeatures);
		this.addCheck(Check.DEADFEATURES, this.checkDeadFeatures);
	}

	checkConsistency(formulae) {
		return new Promise((resolve, reject) => {
			let spass = formulae[FormulaField.SPASS];
			if (!spass) {
				reject("No SPASS formula found.");
			}

			TempFile.write(spass).then(file => {
				return this.execFile(file, SAT_ARGS);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	checkCommonFeatures(formulae) {
		// VARIABLE is common iff and(cnf,not(implies(cnf,VARIABLE))) -> UNSAT, or simplified:
		// VARIABLE is common iff and(cnf,not(VARIABLE)) -> UNSAT,
		// i.e. there is no satisfying assignment in which VARIABLE is false
		return this.checkConjectureForAllVariables(formulae, `${VARIABLE}`);
	}

	checkDeadFeatures(formulae) {
		// VARIABLE is dead iff and(cnf,not(not(VARIABLE))) -> UNSAT,
		// i.e. there is no satisfying assignment in which VARIABLE is true
		return this.checkConjectureForAllVariables(formulae, `not(${VARIABLE})`);
	}

	checkConjectureForAllVariables(formulae, conjecture) {
		return new Promise((resolve, reject) => {
			let variables = formulae[FormulaField.VARIABLES];
			if (!variables) {
				reject("No variables found.");
			}

			let spass = formulae[FormulaField.SPASS];
			if (!spass) {
				reject("No SPASS formula found.");
			}

			return Promise.all(this.writeFiles(variables, spass, conjecture)).then(files => {
				return Promise.all(this.execFiles(files, SAT_ARGS));
			}).then(result => {
				resolve(this.getVariablesWithRejectedConjecture(result, variables));
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	writeFiles(variables, spass, conjecture) {
		let insertPos = spass.indexOf("end_problem.");
		let writeFilePromises = [];
		for (let i = 0; i < variables.length; i++) {
			let conjectures = `list_of_formulae(conjectures).\nformula(${conjecture.replace(VARIABLE, i + 1)}).\nend_of_list.\n`;
			let extendedSpass = spass.substring(0, insertPos) + conjectures + spass.substring(insertPos);
			writeFilePromises.push(TempFile.write(extendedSpass));
		}
		return writeFilePromises;
	}

	parseSAT(output) {
		const SAT = "SPASS beiseite: Completion found.";
		const UNSAT = "SPASS beiseite: Proof found.";

		if (output.includes(SAT)) {
			return true;
		}
		else if (output.includes(UNSAT)) {
			return false;
		}
		else {
			return super.parseSAT(output);
		}
	}

	toDIMACS(spass, preserveSharpSat) {
		return this.exec(spass, (preserveSharpSat ? CNF_SHARPSAT_ARGS : CNF_SAT_ARGS).concat([`-TimeLimit=${this.timeout}`]), this.parseCNF);
	}

	parseCNF(output) {
		const PREDICATES_LIST_START = "predicates[";
		const PREDICATES_LIST_END = "].";

		const CLAUSE_LIST_START = "list_of_clauses(axioms, cnf).";
		const CLAUSE_LIST_END = "end_of_list.";

		const RENAMING_PREDICATE_PREFIX = "SkC";

		let startOfPredicatesList = output.indexOf(PREDICATES_LIST_START) + PREDICATES_LIST_START.length;
		let endOfPredicatesList = output.indexOf(PREDICATES_LIST_END, startOfPredicatesList);
		let predicates = output.substring(startOfPredicatesList, endOfPredicatesList).split("), ").map(predicate => predicate.substring(0, predicate.indexOf(",")).trim().replace("(", ""));
		let numberOfFeaturePredicates = predicates.filter(predicate => !predicate.startsWith(RENAMING_PREDICATE_PREFIX)).length;
		let numberOfPredicates = predicates.length;

		let replaceRenamingPredicate = predicate => {
			return predicate.startsWith(RENAMING_PREDICATE_PREFIX) ? parseInt(predicate.substring(RENAMING_PREDICATE_PREFIX.length)) + numberOfFeaturePredicates + 1 : predicate;
		};

		let startOfClauseList = output.indexOf(CLAUSE_LIST_START) + CLAUSE_LIST_START.length;
		let endOfClauseList = output.indexOf(CLAUSE_LIST_END, startOfClauseList);
		let clauses = output.substring(startOfClauseList, endOfClauseList).trim();

		clauses = clauses.split("\n").map(clause => {
			clause = clause.trim().replace("clause( || ", "");
			clause = clause.substring(0, clause.indexOf(","));
			return clause.split(" -> ").map(implicationSide => implicationSide.split(" "));
		});

		clauses = clauses.map(clause => {
			let dimacsLine = "";

			let leftOperands = clause[0];
			leftOperands.filter(operand => operand.length).forEach(operand => {
				dimacsLine += `-${replaceRenamingPredicate(operand)} `;
			});

			let rightOperands = clause[1];
			rightOperands.filter(operand => operand.length).forEach(operand => {
				dimacsLine += `${replaceRenamingPredicate(operand)} `;
			});

			dimacsLine += "0";

			return dimacsLine;
		});

		return `p cnf ${numberOfPredicates} ${clauses.length}\n${clauses.join("\n")}\n`;
	}
}

module.exports = SPASS;
