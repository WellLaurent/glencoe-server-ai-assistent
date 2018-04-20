const proc = require("child_process");

const TempFile = require("./TempFile");

class Solver {
	constructor(name, cmd) {
		this.name = name;
		this.cmd = cmd;

		this.checks = {};
	}

	getId() {
		return this.name.toUpperCase();
	}

	getName() {
		return this.name;
	}

	addCheck(checkId, checkFunction) {
		this.checks[checkId] = checkFunction.bind(this);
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

	execFile(file, args, parseOutput) {
		return new Promise((resolve, reject) => {
			proc.execFile(this.cmd, args.concat([file]), (error, stdout) => {
				TempFile.delete(file);

				try {
					let result = parseOutput(stdout);
					resolve(result);
				}
				catch (error) {
					reject(`Unable to execute '${this.cmd}'.`);
				}
			});
		});
	}

	spawnFile(file, args, parseOutput) {
		const ERROR_MESSAGE = `Unable to execute '${this.cmd}'.`;

		return new Promise((resolve, reject) => {
			let stdout = "";
			let childProcess = proc.spawn(this.cmd, args.concat([file]));
			childProcess.on("error", () => {
				TempFile.delete(file);

				reject(ERROR_MESSAGE);
			});
			childProcess.stdout.on("data", data => {
				try {
					stdout += data;
				}
				catch (error) {
					reject(ERROR_MESSAGE);
				}
			});
			childProcess.on("close", () => {
				TempFile.delete(file);

				try {
					let result = parseOutput(stdout);
					resolve(result);
				}
				catch (error) {
					reject(ERROR_MESSAGE);
				}
			});
		});
	}
}

Solver.UNABLE_TO_DETERMINE_SAT = "Unable to determine satisfiability.";
Solver.UNABLE_TO_DETERMINE_HASHSAT = "Unable to determine the number of satisfying assignments.";

module.exports = Solver;
