const proc = require("child_process");
const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaType = glencoe.FormulaType;

const Common = require("../Common.js");

const CMD = "SPASS";
const DEFAULT_ARGS = ["-DocProof"];

exports.name = "SPASS";

exports.checks = {};

exports.checks[Check.DEADFEATUREEXISTENCE] = function (formulae) {
	return new Promise((resolve, reject) => {
		let variables = formulae[FormulaType.VARS];
		if (!variables) {
			reject("No variables found.");
		}

		let spass = formulae[FormulaType.SPASS];
		if (!spass) {
			reject("No SPASS formula found.");
		}

		let conjectures = "list_of_formulae(conjectures).\n";
		conjectures += "formula(or(";
		for (let i = 0; i < variables.length; i++) {
			conjectures += `not(${i + 1}),`;
		}
		conjectures = conjectures.substr(0, conjectures.length - 1);	// cut off last comma
		conjectures += ")).\n";
		conjectures += "end_of_list.\n";

		let insertPos = spass.indexOf("end_problem.");
		spass = spass.substring(0, insertPos) + conjectures + spass.substring(insertPos);

		Common.writeTempFile(spass).then(file => {
			solve(file, CMD, DEFAULT_ARGS).then(result => {
				Common.deleteFile(file);
				resolve(result);
			}).catch(reason => {
				Common.deleteFile(file);
				reject(reason);
			});
		}).catch(reason => {
			reject(reason);
		});
	});
};

function solve(file, cmd, args = []) {
	const PROOF_FOUND = "SPASS beiseite: Proof found";

	return new Promise((resolve, reject) => {
		proc.exec(`${cmd} ${args.join(" ")} ${file}`, (error, stdout) => {
			if (error) {
				reject(error.message);
			}
			else if (stdout.includes(PROOF_FOUND)) {
				resolve(true);
			}
			else {
				resolve(false);
			}
		});
	});
}
