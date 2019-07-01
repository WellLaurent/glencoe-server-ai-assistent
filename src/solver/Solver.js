const proc = require("child_process");

const TempFile = require("./TempFile");

class Solver {
	constructor(name, cmd) {
		this._name = name;
		this.cmd = cmd;

		this.checks = new Map();
	}

	get id() {
		return this.name.toUpperCase();
	}

	get name() {
		return this._name;
	}

	addCheck(checkId, checkFunction) {
		if (this.checks.has(checkId)) {
			throw new Error(`Check '${checkId}' already added to solver '${this.name}'.`);
		}
		this.checks.set(checkId, checkFunction.bind(this));
	}

	supportsCheck(checkId) {
		return this.checks.has(checkId);
	}

	get supportedChecks() {
		return this.checks.keys();
	}

	executeCheck(checkId, formulae) {
		if (!this.supportsCheck(checkId)) {
			throw new Error(`Solver '${this.name}' does not support check '${checkId}'.`);
		}
		return this.checks.get(checkId)(formulae);
	}

	exec(fileContent, args, parseOutput = this.parseSAT) {
		return this.writeFile(fileContent).then(file => {
			return this.execFile(file, args, parseOutput);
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

				if (error && error.code === "EAGAIN") {
					reject("Exceeded the limit for system-wide resources (ulimit)");
				}

				try {
					let result = parseOutput.call(this, stdout);
					resolve(result);
				}
				catch (error) {
					reject(error.message);
				}
			});
		});
	}

	spawn(fileContent, args, parseOutput = this.parseSAT) {
		return this.writeFile(fileContent).then(file => {
			return this.spawnFile(file, args, parseOutput);
		});
	}

	spawnFile(file, args, parseOutput = this.parseSAT) {
		return new Promise((resolve, reject) => {
			let stdout = "";
			let childProcess = proc.spawn(this.cmd, args.concat([file]));
			childProcess.on("error", error => {
				TempFile.delete(file);

				reject(error.messsage);
			});
			childProcess.stdout.on("data", data => {
				try {
					stdout += data;
				}
				catch (error) {
					reject(error.message);
				}
			});
			childProcess.on("close", () => {
				TempFile.delete(file);

				try {
					let result = parseOutput.call(this, stdout);
					resolve(result);
				}
				catch (error) {
					reject(error.message);
				}
			});
		});
	}

	writeFileForEachConjecture(fileContent, conjectures) {
		let promises = new Map();
		for (let id in conjectures) {
			promises.set(id, this.writeFile(fileContent, conjectures[id]));
		}
		return promises;
	}

	writeFileForEachVariable(fileContent, variables, conjectureTemplate = null) {
		let promises = [];
		for (let i = 1; i < variables.length; i++) {
			promises.push(this.writeFile(fileContent, conjectureTemplate && conjectureTemplate.replace(Solver.VARIABLE_PLACEHOLDER, i)));
		}
		return promises;
	}

	writeFile(fileContent) {
		return TempFile.write(fileContent);
	}

	getConfirmedConjectures(results, conjectureIds) {
		let confirmedConjectureIds = [];
		for (let i = 0; i < results.length; i++) {
			if (results[i] === false) {
				confirmedConjectureIds.push(conjectureIds[i]);
			}
		}
		return confirmedConjectureIds;
	}

	getVariablesWithConfirmedConjecture(results, variables) {
		let features = [];
		for (let i = 0; i < results.length; i++) {
			if (results[i] === false) {
				features.push(variables[i + 1]);	// 1-based SPASS predicate index
			}
		}
		return features;
	}

	parseSAT(output) {	// eslint-disable-line no-unused-vars
		throw new Error("Unable to determine satisfiability.");
	}

	parseSHARPSAT(output) {	// eslint-disable-line no-unused-vars
		throw new Error("Unable to determine the number of satisfying assignments.");
	}
}

Solver.VARIABLE_PLACEHOLDER = "{*VARIABLE*}";

Solver.VARIABLES_NOT_FOUND = "No variables found.";
Solver.SPASS_NOT_FOUND = "No SPASS formula found.";
Solver.DIMACS_NOT_FOUND = "No DIMACS formula found.";
Solver.CONJECTURES_NOT_FOUND = "No conjectures found.";

module.exports = Solver;
