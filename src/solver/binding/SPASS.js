const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaField = glencoe.FormulaField;

const Solver = require("../Solver");
const TempFile = require("../TempFile");

const CMD = "SPASS";
const SAT_ARGS = ["-DocProof"];

const VARIABLE_PLACEHOLDER = "{*VARIABLE*}";

class SPASS extends Solver {
	constructor() {
		super("SPASS", CMD);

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
				return this.execFile(file, SAT_ARGS, this.constructor.parseSAT);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	checkCommonFeatures(formulae) {
		// VAR is common iff implies(cnf,VAR) -> SAT
		// iff and(cnf,not(implies(cnf,VAR))) -> UNSAT
		return new Promise((resolve, reject) => {
			let spass = formulae[FormulaField.SPASS];
			if (!spass) {
				reject("No SPASS formula found.");
			}

			let formulaRegExp = /formula\((.*)\)\./;
			let matches = spass.match(formulaRegExp);
			let cnf = matches[1];

			return this.checkConjectureForAllVariables(formulae, `implies(${cnf},${VARIABLE_PLACEHOLDER})`).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	checkDeadFeatures(formulae) {
		// VAR is dead iff and(cnf,not(not(VAR))) -> UNSAT
		return this.checkConjectureForAllVariables(formulae, `not(${VARIABLE_PLACEHOLDER})`);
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
				return Promise.all(this.execFiles(files));
			}).then(result => {
				resolve(this.getVariables(result, variables));
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	writeFiles(variables, spass, conjecture) {
		let insertPos = spass.indexOf("end_problem.");
		let writeFilePromises = [];
		for (let i = 0; i < variables.length; i++) {
			let conjectures = `list_of_formulae(conjectures).\nformula(${conjecture.replace(VARIABLE_PLACEHOLDER, i + 1)}).\nend_of_list.\n`;
			let extendedSpass = spass.substring(0, insertPos) + conjectures + spass.substring(insertPos);
			writeFilePromises.push(TempFile.write(extendedSpass));
		}
		return writeFilePromises;
	}

	execFiles(files) {
		return files.map(file => {
			return this.execFile(file, SAT_ARGS, this.constructor.parseSAT);
		});
	}

	getVariables(results, variables) {
		let features = [];
		for (let i = 0; i < results.length; i++) {
			if (results[i] === false) {
				features.push(variables[i]);
			}
		}
		return features;
	}

	static parseSAT(output) {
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
}

module.exports = SPASS;
