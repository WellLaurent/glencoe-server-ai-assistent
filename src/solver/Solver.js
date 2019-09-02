const proc = require("child_process");

const Common = require("glencoe-lib").Common;

const TempFile = require("./TempFile");

const CHUNK_SIZE = 100;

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
			throw new Error(`Check '${checkId}' already added to solver '${this.name}'`);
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
			throw new Error(`Solver '${this.name}' does not support check '${checkId}'`);
		}
		return this.checks.get(checkId)(formulae);
	}

	execMultiple(fileContents, args, parseOutput = this.parseSAT) {
		return Common.createChunkedArray(fileContents, CHUNK_SIZE).reduce((previousChunkPromise, currentChunk) => {
			return previousChunkPromise.then(results => {
				return Promise.all(currentChunk.map(fileContent => {
					return this.exec(fileContent, args, parseOutput);
				})).then(chunkResults => {
					return results.concat(chunkResults);
				});
			});
		}, Promise.resolve([]));
	}

	exec(fileContent, args, parseOutput = this.parseSAT) {
		return this.writeFile(fileContent).then(file => {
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
		throw new Error("Unable to determine satisfiability");
	}

	parseSHARPSAT(output) {	// eslint-disable-line no-unused-vars
		throw new Error("Unable to determine the number of satisfying assignments");
	}

	checkConjectures(formula, conjectures, args) {
		let fileContents = [];
		let conjectureIds = [];

		for (let id in conjectures) {
			fileContents.push(this.getConjectureFileContent(formula, conjectures[id]));
			conjectureIds.push(id);
		}

		return this.execMultiple(fileContents, args).then(results => {
			return Promise.resolve(this.getConfirmedConjectures(results, conjectureIds));
		});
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
		let fileContents = [];
		for (let i = 1; i < variables.length; i++) {
			fileContents.push(this.getConjectureFileContent(formula, conjectureTemplate.replace(Solver.VARIABLE_PLACEHOLDER, i)));
		}

		return this.execMultiple(fileContents, args).then(results => {
			return Promise.resolve(this.getVariablesWithConfirmedConjecture(results, variables));
		});
	}

	getVariablesWithConfirmedConjecture(results, variables) {
		let result = [];
		for (let i = 0; i < results.length; i++) {
			if (results[i] === false) {
				result.push(variables[i + 1]);	// 1-based SPASS predicate index -> variables[0] === null
			}
		}
		return result;
	}

	getConjectureFileContent(fileContent, conjecture) {	// eslint-disable-line no-unused-vars
		throw new Error("Unable to create file content");
	}
}

Solver.VARIABLE_PLACEHOLDER = "{*VARIABLE*}";

Solver.CONJECTURES_NOT_FOUND = "No conjectures found";
Solver.DEAD_VARIABLES_NOT_FOUND = "No dead variables found";
Solver.DESELECTED_VARIABLES_NOT_FOUND = "No deselected variables found";
Solver.DIMACS_NOT_FOUND = "No DIMACS formula found";
Solver.SELECTED_VARIABLES_NOT_FOUND = "No selected variables found";
Solver.SPASS_NOT_FOUND = "No SPASS formula found";
Solver.VARIABLES_NOT_FOUND = "No variables found";

module.exports = Solver;
