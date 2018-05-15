const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaField = glencoe.FormulaField;

const Solver = require("../Solver");
const TempFile = require("../TempFile");

const CMD = "SPASS";
const SAT_ARGS = ["-DocProof"];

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
		return new Promise((resolve, reject) => {
			let variables = formulae[FormulaField.VARIABLES];
			if (!variables) {
				reject("No variables found.");
			}

			let spass = formulae[FormulaField.SPASS];
			if (!spass) {
				reject("No SPASS formula found.");
			}

			return Promise.all(this.writeCheckCommonFeaturesFiles(variables, spass)).then(files => {
				return Promise.all(this.execFiles(files));
			}).then(result => {
				resolve(this.getFeatures(result, variables));
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	writeCheckCommonFeaturesFiles(variables, spass) {
		// extract CNF
		let formulaRegExp = /formula\((.*)\)\./;
		let matches = spass.match(formulaRegExp);
		let cnf = matches[1];

		// each Promise creates a SPASS file that checks one feature for being common
		let insertPos = spass.indexOf("end_problem.");
		let writeFilePromises = [];
		for (let i = 0; i < variables.length; i++) {
			// add conjecture
			let conjecture = `list_of_formulae(conjectures).\nformula(implies(${cnf},${i + 1})).\nend_of_list.\n`;
			let extendedSpass = spass.substring(0, insertPos) + conjecture + spass.substring(insertPos);
			writeFilePromises.push(TempFile.write(extendedSpass));
		}
		return writeFilePromises;
	}

	checkDeadFeatures(formulae) {
		return new Promise((resolve, reject) => {
			let variables = formulae[FormulaField.VARIABLES];
			if (!variables) {
				reject("No variables found.");
			}

			let spass = formulae[FormulaField.SPASS];
			if (!spass) {
				reject("No SPASS formula found.");
			}

			return Promise.all(this.writeCheckDeadFeaturesFiles(variables, spass)).then(files => {
				return Promise.all(this.execFiles(files));
			}).then(result => {
				resolve(this.getFeatures(result, variables));
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	writeCheckDeadFeaturesFiles(variables, spass) {
		// each Promise creates a SPASS file that checks one feature for being dead
		let insertPos = spass.indexOf("end_problem.");
		let writeFilePromises = [];
		for (let i = 0; i < variables.length; i++) {
			// add conjecture
			let conjecture = `list_of_formulae(conjectures).\nformula(not(${i + 1})).\nend_of_list.\n`;
			let extendedSpass = spass.substring(0, insertPos) + conjecture + spass.substring(insertPos);
			writeFilePromises.push(TempFile.write(extendedSpass));
		}
		return writeFilePromises;
	}

	execFiles(files) {
		return files.map(file => {
			return this.execFile(file, SAT_ARGS, this.constructor.parseSAT);
		});
	}

	getFeatures(results, variables) {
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
