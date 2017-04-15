const proc = require("child_process");
const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaType = glencoe.FormulaType;

const Common = require("../Common");

function solve(file, cmd, args = []) {
	const SATISFIABLE = /\bSATISFIABLE\b/;
	const UNSATISFIABLE = /\bUNSATISFIABLE\b/;

	return new Promise((resolve, reject) => {
		proc.execFile(cmd, args.concat([file]), (error, stdout) => {
			if (stdout.search(SATISFIABLE) > -1) {
				resolve(true);
			}
			else if (stdout.search(UNSATISFIABLE) > -1) {
				resolve(false);
			}
			else if (error && error.message) {
				reject(error.message);
			}
			else {
				reject(stdout.toString());
			}
		});
	});
}

exports.checks = {};

exports.checks[Check.CONSISTENCY] = function (formulae, cmd, args = []) {
	return new Promise((resolve, reject) => {
		let dimacs = formulae[FormulaType.DIMACS];
		if (!dimacs) {
			reject("No DIMACS formula found.");
		}

		Common.writeTempFile(dimacs).then(file => {
			solve(file, cmd, args).then(result => {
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

exports.checks[Check.DEADFEATURES] = function (formulae, cmd, args = []) {
	return new Promise((resolve, reject) => {
		let variables = formulae[FormulaType.VARS];
		if (!variables) {
			reject("No variables found.");
		}

		let dimacs = formulae[FormulaType.DIMACS];
		if (!dimacs) {
			reject("No DIMACS formula found.");
		}

		// each writeFilePromise creates a DIMACS file
		// with one additional clause for one variable
		// that we want to check for being dead

		let dimacsLines = dimacs.split("\n");
		let problemLineSegments = dimacsLines[0].split(" ");
		problemLineSegments[3]++;	// increment number of clauses
		dimacsLines[0] = problemLineSegments.join(" ");
		dimacs = dimacsLines.join("\n");

		let writeFilePromises = [];
		for (let i = 1; i <= variables.length; i++) {
			writeFilePromises.push(Common.writeTempFile(`${dimacs}${i} 0\n`));
		}

		return Promise.all(writeFilePromises)
			.then(files => {
				let executePromises = [];
				for (let file of files) {
					executePromises.push(solve(file, cmd, args));
				}

				return Promise.all(executePromises)
					.then(result => {
						for (let file of files) {
							Common.deleteFile(file);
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
							Common.deleteFile(file);
						}

						reject(reason);
					});
			})
			.catch(reason => {
				reject(reason);
			});
	});
};
