const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaField = glencoe.FormulaField;

const Solver = require("../Solver");

const CMD = "SPASS";
const SAT_ARGS = [];
const CNF_ARGS = ["-Flotter"];
const CNF_NO_RENAMING_ARGS = CNF_ARGS.concat(["-CNFRenaming=0"]);

class SPASS extends Solver {
	constructor(timeout = 20000) {
		super("SPASS", CMD);

		this.timeout = (timeout / 1000) * 1.1;

		this.addCheck(Check.CONSISTENCY, this.checkConsistency);
		this.addCheck(Check.CONJECTURES, this.checkConjectures);
		this.addCheck(Check.COMMONFEATURES, this.checkCommonFeatures);
		this.addCheck(Check.DEADFEATURES, this.checkDeadFeatures);
		this.addCheck(Check.ATOMICSETS, this.checkAtomicSets);
	}

	checkConsistency(formulae) {
		let spass = formulae[FormulaField.SPASS];
		if (!spass) {
			return Promise.reject(Solver.SPASS_NOT_FOUND);
		}

		return this.exec(spass, SAT_ARGS);
	}

	checkConjectures(formulae) {
		let spass = formulae[FormulaField.SPASS];
		if (!spass) {
			return Promise.reject(Solver.SPASS_NOT_FOUND);
		}

		let conjectures = formulae[FormulaField.CONJECTURES];
		if (!conjectures) {
			return Promise.reject(Solver.CONJECTURES_NOT_FOUND);
		}

		return super.checkConjectures(spass, conjectures, SAT_ARGS);
	}

	checkCommonFeatures(formulae) {
		return this.checkConjectureForEachVariable(formulae, Solver.VARIABLE_PLACEHOLDER);
	}

	checkDeadFeatures(formulae) {
		return this.checkConjectureForEachVariable(formulae, `not(${Solver.VARIABLE_PLACEHOLDER})`);
	}

	checkConjectureForEachVariable(formulae, conjectureTemplate) {
		let spass = formulae[FormulaField.SPASS];
		if (!spass) {
			return Promise.reject(Solver.SPASS_NOT_FOUND);
		}

		let variables = formulae[FormulaField.VARIABLES];
		if (!variables) {
			return Promise.reject(Solver.VARIABLES_NOT_FOUND);
		}

		return super.checkConjectureForEachVariable(spass, conjectureTemplate, variables, SAT_ARGS);
	}

	checkAtomicSets(formulae) {
		let spass = formulae[FormulaField.SPASS];
		if (!spass) {
			return Promise.reject(Solver.SPASS_NOT_FOUND);
		}

		let variables = formulae[FormulaField.VARIABLES];
		if (!variables) {
			return Promise.reject(Solver.VARIABLES_NOT_FOUND);
		}

		let fileContents = [];
		let variablePairs = [];

		for (let i = 1, n = variables.length - 1; i < n; i++) {	// 1-based SPASS predicate index -> variables[0] === null
			for (let j = i + 1; j <= n; j++) {
				fileContents.push(this.getConjectureFileContent(spass, `equiv(${i},${j})`));
				variablePairs.push([i, j]);
			}
		}

		return this.execMultiple(fileContents, SAT_ARGS).then(results => {
			return Promise.resolve(this.getAtomicSets(results, variablePairs, variables));
		});
	}

	getConjectureFileContent(spass, conjecture) {
		const FORMULA_PREFIX = "formula(and(";

		let insertPos = spass.indexOf(FORMULA_PREFIX);
		return `${spass.substring(0, insertPos + FORMULA_PREFIX.length)}not(${conjecture}),${spass.substring(insertPos + FORMULA_PREFIX.length)}`;
	}

	getAtomicSets(results, variablePairs, variables) {
		let indices = [];

		// filter pairs of equivalent features
		let equivalentPairs = [];
		for (let i = 0; i < results.length; i++) {
			if (results[i] === false) {
				let equivalentPair = variablePairs[i];
				equivalentPairs.push(equivalentPair);
				indices.push(equivalentPair[0], equivalentPair[1]);
			}
		}

		// set of features that are part of some atomic set
		indices = Array.from(new Set(indices));

		// collect equivalent features
		let atomicSets = {};

		while (indices.length > 0) {
			let index = indices.shift();

			for (let equivalentPair of equivalentPairs) {
				if (equivalentPair[0] === index) {
					if (!atomicSets[index]) {
						atomicSets[index] = [index];
					}
					atomicSets[index].push(equivalentPair[1]);

					let rightIndex = indices.indexOf(equivalentPair[1]);
					if (rightIndex > -1) {
						indices.splice(rightIndex, 1);
					}
				}
			}
		}

		return Promise.resolve(Object.values(atomicSets).map(set => set.map(index => variables[index])));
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

	toDIMACS(formulae, allowRenaming = true) {
		let spass = formulae[FormulaField.SPASS];
		if (!spass) {
			return Promise.reject(Solver.SPASS_NOT_FOUND);
		}

		return this.exec(spass, this.getCNFArgs(allowRenaming), this.parseCNF);
	}

	toDIMACSMultiple(fileContents, allowRenaming = true) {
		return this.execMultiple(fileContents, this.getCNFArgs(allowRenaming), this.parseCNF);
	}

	getCNFArgs(allowRenaming) {
		return (allowRenaming ? CNF_ARGS : CNF_NO_RENAMING_ARGS).concat([`-TimeLimit=${this.timeout}`]);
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
