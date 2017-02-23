const proc = require("child_process");
const FormulaType = require("glencoe-lib").FormulaType;

const Common = require("../Common.js");

function solve(file, cmd, args = []) {
	const SATISFIABLE = /\bSATISFIABLE\b/;
	const UNSATISFIABLE = /\bUNSATISFIABLE\b/;

	return new Promise((resolve, reject) => {
		proc.exec(`${cmd} ${args.join(" ")} ${file}`, (error, stdout) => {
			if (stdout.search(SATISFIABLE) > -1) {
				resolve(true);
			}
			else if (stdout.search(UNSATISFIABLE) > -1) {
				resolve(false);
			}
			else {
				reject(error.message);
			}
		});
	});
}

exports.checkConsistency = function (formulae, cmd, args = []) {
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

exports.checkDeadFeatures = function (formulae, cmd, args = []) {
	return new Promise((resolve, reject) => {
		let featuresIds = formulae[FormulaType.LIST];
		if (!featuresIds) {
			reject("No feature ID list found.");
		}

		let dimacs = formulae[FormulaType.DIMACS];
		if (!dimacs) {
			reject("No DIMACS formula found.");
		}

		let dimacsLines = dimacs.split("\n");
		let problemLineSegments = dimacsLines[0].split(" ");
		let numberOfVariables = problemLineSegments[2];
		problemLineSegments[3]++;	// increment number of clauses
		dimacsLines[0] = problemLineSegments.join(" ");
		dimacs = dimacsLines.join("\n");

		// each writeFilePromise creates a DIMACS file with one
		// additional clause for one variable that we
		// want to check for being dead
		let writeFilePromises = [];
		for (let i = 1; i <= numberOfVariables; i++) {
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
								deadFeatures.push(featuresIds[i]);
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

function getNumberOfSolutions(file, cmd, args = []) {
	const SOLUTIONS_LINE_PREFIX = "s SOLUTIONS ";

	args.push(file);

	return new Promise((resolve, reject) => {
		let output = "";
		let childProcess = proc.spawn(cmd, args);
		childProcess.stdout.on("data", data => { output += data; });
		childProcess.on("close", code => {
			if (output.includes(SOLUTIONS_LINE_PREFIX)) {
				try {
					let numberOfSolutions = parseInt(output.substring(output.search(SOLUTIONS_LINE_PREFIX) + SOLUTIONS_LINE_PREFIX.length));
					resolve(numberOfSolutions);
				}
				catch (error) {
					reject(error.message);
				}
			}
			else {
				reject(code);
			}
		});
	});
}

exports.checkNumberOfPossibleConfigurations = function (formulae, cmd, args = []) {
	return new Promise((resolve, reject) => {
		let dimacs = formulae[FormulaType.DIMACS];
		if (!dimacs) {
			reject("No DIMACS formula found.");
		}

		Common.writeTempFile(dimacs).then(file => {
			getNumberOfSolutions(file, cmd, args).then(result => {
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
