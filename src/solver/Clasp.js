const proc = require("child_process");
const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaType = glencoe.FormulaType;

const DIMACSSolver = require("./DIMACSSolver");
const TempFile = require("../TempFile");

const CMD = "clasp";
const SOLVE_ARGS = ["--verbose=0"];
const PC_ARGS = SOLVE_ARGS.concat(["--models=0"]);

function getNumberOfSolutions(file, cmd, args = []) {
	return new Promise((resolve, reject) => {
		let output = "";
		let childProcess = proc.spawn(cmd, args.concat([file]));
		childProcess.on("error", (error) => { reject(error.message); });
		childProcess.stdout.on("data", data => { output += data; });
		childProcess.on("close", code => {
			if (output.includes("SATISFIABLE")) {
				let numberOfSolutions = (output.match(/v/g) || []).length;
				resolve(numberOfSolutions);
			}
			else {
				reject(code);
			}
		});
	});
}

exports.name = "clasp";

exports.checks = {};

exports.checks[Check.CONSISTENCY] = function (formulae) {
	return DIMACSSolver.checks[Check.CONSISTENCY](formulae, CMD, SOLVE_ARGS);
};

exports.checks[Check.DEADFEATURES] = function (formulae) {
	return DIMACSSolver.checks[Check.DEADFEATURES](formulae, CMD, SOLVE_ARGS);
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
