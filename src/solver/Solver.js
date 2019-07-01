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

	writeFile(fileContent) {
		return TempFile.write(fileContent);
	}

	parseSAT(output) {	// eslint-disable-line no-unused-vars
		throw new Error("Unable to determine satisfiability.");
	}

	parseSHARPSAT(output) {	// eslint-disable-line no-unused-vars
		throw new Error("Unable to determine the number of satisfying assignments.");
	}

	checkConjectures(formula, conjectures, args) {
		let conjectureFiles = this.writeConjectures(formula, conjectures);

		return Promise.all(Array.from(conjectureFiles.values())).then(files => {
			return Promise.all(this.execFiles(files, args));
		}).then(result => {
			return Promise.resolve(this.getConfirmedConjectures(result, Array.from(conjectureFiles.keys())));
		});
	}

	writeConjectures(formula, conjectures) {
		let promises = new Map();
		for (let id in conjectures) {
			promises.set(id, this.writeFile(formula, conjectures[id]));
		}
		return promises;
	}

	getConfirmedConjectures(results, conjectureIds) {
		let ids = [];
		for (let i = 0; i < results.length; i++) {
			if (results[i] === false) {
				ids.push(conjectureIds[i]);
			}
		}
		return ids;
	}

	checkConjectureForEachVariable(formula, conjectureTemplate, variables, args) {
		return Promise.all(this.writeConjectureForEachVariable(formula, conjectureTemplate, variables)).then(files => {
			return Promise.all(this.execFiles(files, args));
		}).then(results => {
			return Promise.resolve(this.getVariablesWithConfirmedConjecture(results, variables));
		});
	}

	writeConjectureForEachVariable(formula, conjectureTemplate, variables) {
		let promises = [];
		for (let i = 1; i < variables.length; i++) {
			promises.push(this.writeFile(formula, conjectureTemplate.replace(Solver.VARIABLE_PLACEHOLDER, i)));
		}
		return promises;
	}

	getVariablesWithConfirmedConjecture(results, variables) {
		let ids = [];
		for (let i = 0; i < results.length; i++) {
			if (results[i] === false) {
				ids.push(variables[i + 1]);	// 1-based SPASS predicate index -> variables[0] === null
			}
		}
		return ids;
	}
}

Solver.VARIABLE_PLACEHOLDER = "{*VARIABLE*}";

Solver.VARIABLES_NOT_FOUND = "No variables found.";
Solver.SPASS_NOT_FOUND = "No SPASS formula found.";
Solver.DIMACS_NOT_FOUND = "No DIMACS formula found.";
Solver.CONJECTURES_NOT_FOUND = "No conjectures found.";

module.exports = Solver;
