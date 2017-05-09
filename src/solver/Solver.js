const proc = require("child_process");

const TempFile = require("../TempFile");

class Solver {
	constructor(name, cmd) {
		this.name = name;
		this.cmd = cmd;

		this.checks = {};
	}

	execFile(file, args, getResultFromOutput) {
		return new Promise((resolve, reject) => {
			proc.execFile(this.cmd, args.concat([file]), (error, stdout) => {
				TempFile.delete(file);

				try {
					let result = getResultFromOutput(stdout);
					resolve(result);
				}
				catch (error) {
					reject(`Unable to execute '${this.cmd}'.`);
				}
			});
		});
	}

	spawnFile(file, args, getResultFromOutput) {
		return new Promise((resolve, reject) => {
			let stdout = "";
			let childProcess = proc.spawn(this.cmd, args.concat([file]));
			childProcess.on("error", () => {
				TempFile.delete(file);

				reject(`Unable to execute '${this.cmd}'.`);
			});
			childProcess.stdout.on("data", data => { stdout += data; });
			childProcess.on("close", () => {
				TempFile.delete(file);

				try {
					let result = getResultFromOutput(stdout);
					resolve(result);
				}
				catch (error) {
					reject(`Unable to execute '${this.cmd}'.`);
				}
			});
		});
	}

	getId() {
		return this.name.toUpperCase();
	}

	getName() {
		return this.name;
	}

	addCheck(checkId, method) {
		this.checks[checkId] = method.bind(this);
	}

	supportsCheck(checkId) {
		return this.checks.hasOwnProperty(checkId);
	}

	getSupportedChecks() {
		return Object.keys(this.checks);
	}

	executeCheck(checkId, formulae) {
		if (!this.supportsCheck(checkId)) {
			throw new Error(`Solver ${this.getName()} does not support check '${checkId}'.`);
		}
		return this.checks[checkId](formulae);
	}
}

Solver.UNABLE_TO_DETERMINE_SAT_MESSAGE = "Unable to determine satisfiability.";
Solver.UNABLE_TO_DETERMINE_SAT_ASSIGNMENTS_MESSAGE = "Unable to determine the number of satisfying assignments.";

module.exports = Solver;
