const proc = require("child_process");
const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaType = glencoe.FormulaType;

const TempFile = require("../TempFile");

const CMD = "SPASS";
const SOLVE_ARGS = ["-DocProof"];

function solve(file, cmd, args) {
	const COMPLETION_FOUND = "SPASS beiseite: Completion found.";

	return new Promise((resolve, reject) => {
		proc.execFile(cmd, args.concat([file]), (error, stdout) => {
			if (error) {
				reject(error.message);
			}
			else if (stdout.includes(COMPLETION_FOUND)) {
				resolve(true);
			}
			else {
				resolve(false);
			}
		});
	});
}

exports.name = "SPASS";

exports.checks = {};

exports.checks[Check.CONSISTENCY] = function (formulae) {
	return new Promise((resolve, reject) => {
		let spass = formulae[FormulaType.SPASS];
		if (!spass) {
			reject("No SPASS formula found.");
		}

		TempFile.write(spass).then(file => {
			solve(file, CMD, SOLVE_ARGS).then(result => {
				TempFile.delete(file);
				resolve(result);
			}).catch(reason => {
				TempFile.delete(file);
				reject(reason);
			});
		}).catch(reason => {
			reject(reason);
		});
	});
};

exports.checks[Check.DEADFEATURES] = function (formulae) {
	return new Promise((resolve, reject) => {
		let variables = formulae[FormulaType.VARS];
		if (!variables) {
			reject("No variables found.");
		}

		let spass = formulae[FormulaType.SPASS];
		if (!spass) {
			reject("No SPASS formula found.");
		}

		// each writeFilePromise creates a SPASS file
		// with one additional formula in the list of conjectures
		// for one variable that we want to check for being dead
		let insertPos = spass.indexOf("end_problem.");
		let writeFilePromises = [];
		for (let i = 0; i < variables.length; i++) {
			let conjectures = `list_of_formulae(conjectures).\nformula(not(${i + 1})).\nend_of_list.\n`;
			writeFilePromises.push(TempFile.write(spass.substring(0, insertPos) + conjectures + spass.substring(insertPos)));
		}

		return Promise.all(writeFilePromises)
			.then(files => {
				let executePromises = [];
				for (let file of files) {
					executePromises.push(solve(file, CMD, SOLVE_ARGS));
				}

				return Promise.all(executePromises)
					.then(result => {
						for (let file of files) {
							TempFile.delete(file);
						}

						let deadFeatures = [];
						for (let i = 0; i < result.length; i++) {
							if (result[i] === false) {
								deadFeatures.push(variables[i]);
							}
						}
						resolve(deadFeatures);
					})
					.catch(reason => {
						for (let file of files) {
							TempFile.delete(file);
						}
						reject(reason);
					});
			})
			.catch(reason => {
				reject(reason);
			});
	});
};
