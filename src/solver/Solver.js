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
			proc.execFile(this.cmd, args.concat([file]), (error, stdout, stderr) => {
				TempFile.delete(file);

				if (error) {
					reject(`Unable to execute '${this.cmd} ${args.concat([file]).join(" ")}': ${error.message ? error.message : stderr}`);
				}
				else {
					resolve(getResultFromOutput(stdout));
				}
			});
		});
	}

	spawnFile(file, args, getResultFromOutput) {
		return new Promise((resolve, reject) => {
			let stdout = "";
			let stderr = "";
			let childProcess = proc.spawn(this.cmd, args.concat([file]));
			childProcess.stdout.on("data", data => { stdout += data; });
			childProcess.stderr.on("data", data => { stderr += data; });
			childProcess.on("close", () => {
				TempFile.delete(file);

				resolve(getResultFromOutput(stdout));
			});
			childProcess.on("error", error => {
				TempFile.delete(file);

				reject(`Unable to execute '${this.cmd} ${args.concat([file]).join(" ")}': ${error.message ? error.message : stderr}`);
			});
		});
	}

	getId() {
		return this.name.toUpperCase();
	}

	getName() {
		return this.name;
	}

	addCheck(checkId, promise) {
		this.checks[checkId] = promise;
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

module.exports = Solver;
