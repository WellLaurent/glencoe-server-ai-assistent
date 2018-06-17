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
			throw new Error(`Solver '${this.getName()}' does not support check '${checkId}'.`);
		}
		return this.checks[checkId](formulae);
	}

	exec(fileContent, args, parseOutput = this.parseSAT) {
		return new Promise((resolve, reject) => {
			TempFile.write(fileContent).then(file => {
				return this.execFile(file, args, parseOutput);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	execFiles(files, args, parseOutput = this.parseSAT) {
		return files.map(file => {
			return this.execFile(file, args, parseOutput);
		});
	}

	execFile(file, args, parseOutput = this.parseSAT) {
		return new Promise((resolve, reject) => {
			proc.execFile(this.cmd, args.concat([file]), (error, stdout) => {
				TempFile.delete(file);

				try {
					let result = parseOutput.call(this, stdout);
					resolve(result);
				}
				catch (error) {
					reject(`Unable to execute '${this.cmd}'.`);
				}
			});
		});
	}

	spawnFile(file, args, parseOutput = this.parseSAT) {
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
					let result = parseOutput.call(this, stdout);
					resolve(result);
				}
				catch (error) {
					reject(ERROR_MESSAGE);
				}
			});
		});
	}

	getFalseVariables(results, variables) {
		let features = [];
		for (let i = 0; i < results.length; i++) {
			if (results[i] === false) {
				features.push(variables[i]);
			}
		}
		return features;
	}

	parseSAT(output) {	// eslint-disable-line no-unused-vars
		throw new Error("Unable to determine satisfiability.");
	}
}

module.exports = Solver;
