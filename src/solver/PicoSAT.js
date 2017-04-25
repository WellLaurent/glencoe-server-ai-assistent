const proc = require("child_process");
const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaType = glencoe.FormulaType;

const DIMACSSolver = require("./DIMACSSolver");
const TempFile = require("../TempFile");

const CMD = "picosat";
const PC_ARGS = ["--all", "-n"];

function getNumberOfSolutions(file, cmd, args = []) {
	const SOLUTIONS_LINE_PREFIX = "s SOLUTIONS ";

	return new Promise((resolve, reject) => {
		proc.execFile(cmd, args.concat([file]), (error, stdout) => {
			if (stdout.includes(SOLUTIONS_LINE_PREFIX)) {
				try {
					let numberOfSolutions = parseInt(stdout.substring(stdout.search(SOLUTIONS_LINE_PREFIX) + SOLUTIONS_LINE_PREFIX.length));
					resolve(numberOfSolutions);
				}
				catch (error) {
					reject(error.message);
				}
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

exports.name = "PicoSAT";

exports.checks = {};

exports.checks[Check.CONSISTENCY] = function (formulae) {
	return DIMACSSolver.checks[Check.CONSISTENCY](formulae, CMD);
};

exports.checks[Check.DEADFEATURES] = function (formulae) {
	return DIMACSSolver.checks[Check.DEADFEATURES](formulae, CMD);
};

exports.checks[Check.POSSIBLECONFIGURATIONS] = function (formulae) {
	return new Promise((resolve, reject) => {
		let dimacs = formulae[FormulaType.DIMACS];
		if (!dimacs) {
			reject("No DIMACS formula found.");
		}

		TempFile.write(dimacs).then(file => {
			getNumberOfSolutions(file, CMD, PC_ARGS).then(result => {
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
