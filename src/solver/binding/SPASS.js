const proc = require("child_process");
const fs = require("fs");

const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaField = glencoe.FormulaField;

const Solver = require("../Solver");
const TempFile = require("../TempFile");

const CMD = "SPASS";
const SAT_ARGS = ["-DocProof"];
const TO_CNF_ARGS = ["-Flotter"];

const CMD_TO_DIMACS = "dfg2dimacs";
const TO_DIMACS_ARGS = [];

const VARIABLE = "{*VARIABLE*}";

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
				resolve(this.getFalseVariables(result, variables));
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

	static toDIMACS(spass) {
		return toCNF(spass).then(cnf => {
			return toDIMACS(cnf);
		});
	}
}

function toCNF(spass) {
	return exec(CMD, TO_CNF_ARGS, spass);
}

function toDIMACS(cnf) {
	return exec(CMD_TO_DIMACS, TO_DIMACS_ARGS, cnf);
}

function exec(cmd, args, inputFileContent) {
	return new Promise((resolve, reject) => {
		let outputFile = TempFile.create();

		TempFile.write(inputFileContent).then(inputFile => {
			return new Promise((resolve, reject) => {
				proc.execFile(cmd, args.concat([inputFile, outputFile]), error => {
					TempFile.delete(inputFile);

					if (error) {
						reject(`Unable to execute '${cmd}'.`);
					}
					else {
						fs.readFile(outputFile, { encoding: "utf8" }, (error, outputFileContent) => {
							TempFile.delete(outputFile);

							if (error) {
								reject("Unable to read output file.");
							}
							else {
								resolve(outputFileContent);
							}
						});
					}
				});
			});
		}).then(result => {
			resolve(result);
		}).catch(reason => {
			reject(reason);
		});
	});
}

module.exports = SPASS;
