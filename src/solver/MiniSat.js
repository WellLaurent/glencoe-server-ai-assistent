const proc = require("child_process");
const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaType = glencoe.FormulaType;

const Common = require("../Common.js");

const CMD = "minisat -verb=0";
const EXIT_CODE_SATISFIABLE = 10;
const EXIT_CODE_UNSATISFIABLE = 20;

exports.name = "MiniSat";

exports.checks = {};
exports.checks[Check.CONSISTENCY] = checkConsistency;
exports.checks[Check.DEADFEATURES] = checkDeadFeatures;
exports.checks[Check.DEADFEATUREEXISTENCE] = checkDeadFeatureExistence;

function checkConsistency(formulae) {
	return new Promise((resolve, reject) => {
		let dimacs = formulae[FormulaType.DIMACS];
		if (!dimacs) {
			reject("No DIMACS formula found.");
		}

		Common.writeTempFile(dimacs).then(file => {
			solve(file).then(result => {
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
}

function checkDeadFeatures(formulae) {
	return new Promise((resolve, reject) => {
		let featuresIds = formulae[FormulaType.LIST];
		if (!featuresIds) {
			reject("No feature ID list found.");
		}

		let dimacs = formulae[FormulaType.DIMACS];
		if (!dimacs) {
			reject("No DIMACS formula found.");
		}

		let dimacsSegments = dimacs.split(" ");
		let numberOfVariables = dimacsSegments[2];
		dimacsSegments[3]++;	// increment number of clauses
		dimacs = dimacsSegments.join(" ");

		// each writeFilePromise creates a DIMACS file with one
		// additional clause for one variable that we
		// want to check for being dead
		let writeFilePromises = [];
		for (let i = 1; i <= numberOfVariables; i++) {
			writeFilePromises.push(Common.writeTempFile(`${dimacs} ${i} 0`));
		}

		return Promise.all(writeFilePromises)
			.then(files => {
				let executePromises = [];
				for (let file of files) {
					executePromises.push(solve(file));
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
}

function checkDeadFeatureExistence(formulae) {
	return new Promise((resolve, reject) => {
		checkDeadFeatures(formulae).then(deadFeatures => {
			resolve(deadFeatures.length > 0);
		}).catch(reason => {
			reject(reason);
		});
	});
}

function solve(file) {
	return new Promise((resolve, reject) => {
		proc.exec(`${CMD} ${file}`, (error) => {
			if (error && error.code === EXIT_CODE_SATISFIABLE) {
				resolve(true);
			}
			else if (error && error.code === EXIT_CODE_UNSATISFIABLE) {
				resolve(false);
			}
			else if (error) {
				reject(error.message);
			}
			else {
				reject("Unknown Error.");
			}
		});
	});
}
