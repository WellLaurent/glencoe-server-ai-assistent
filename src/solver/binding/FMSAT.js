const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const ConfigurationMode = glencoe.ConfigurationMode;
const FormulaField = glencoe.FormulaField;

const DIMACSSolver = require("../DIMACSSolver");
const TempFile = require("../TempFile");

const CMD = "java";
const SAT_ARGS = ["-jar", "/opt/fmSAT.jar"];
const CONFIG_STRICT_ARGS = ["-jar", "/opt/fmSAT.jar", "-c"];
const CONFIG_FREE_ARGS = ["-jar", "/Users/anna/Desktop/GlencoeTest/fmSATC.jar", "-c_sat"];

class FMSAT extends DIMACSSolver {
	constructor() {
		super("fmSAT", CMD);

		this.addCheck(Check.CONSISTENCY, this.checkConsistency);
		this.addCheck(Check.COMMONFEATURES, this.checkCommonFeatures);
		this.addCheck(Check.DEADFEATURES, this.checkDeadFeatures);
	}

	checkConsistency(formulae) {
		return super.checkConsistency(formulae, SAT_ARGS);
	}

	checkCommonFeatures(formulae) {
		return super.checkCommonFeatures(formulae, SAT_ARGS);
	}

	checkDeadFeatures(formulae) {
		return super.checkDeadFeatures(formulae, SAT_ARGS);
	}

	executeConfiguration(mode, formulae) {
		return mode === ConfigurationMode.STRICT ? this.executeStrictConfiguration(formulae) : this.executeFreeConfiguration(formulae);
	}

	executeStrictConfiguration(formulae) {
		return new Promise((resolve, reject) => {
			let variables = formulae[FormulaField.VARIABLES];
			if (!variables) {
				reject("No variables found.");
			}

			let dimacs = formulae[FormulaField.DIMACS];
			if (!dimacs) {
				reject("No DIMACS formula found.");
			}

			let configuration = formulae[FormulaField.CONFIGURATION];
			if (configuration) {
				dimacs = `${configuration}${dimacs}`; // TODO: newline?
			}

			TempFile.write(dimacs).then(file => {
				return this.execFile(file, CONFIG_STRICT_ARGS, this.parseStrictConfigurationStatus);
			}).then(result => {
				resolve(this.getStrictConfigurationStatus(result, variables));
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	parseStrictConfigurationStatus(output) {
		let decisions = this.parseDecisions(output);

		if (decisions) {
			return {
				decisions: decisions,
				buildable: this.parseBuildability(output)	// TODO: rename?
			};
		}
		else {
			throw new Error("Unable to determine configuration.");
		}
	}

	parseDecisions(output) {
		const DECISIONS_LINE_PREFIX = "v ";
		const SEPARATOR = " ";

		if (output.includes(DECISIONS_LINE_PREFIX)) {
			return null;
		}
		else {
			return ((output.substring(output.search(DECISIONS_LINE_PREFIX) + DECISIONS_LINE_PREFIX.length)).split(SEPARATOR)).map(variableIndex => parseInt(variableIndex));	// TODO: respond with feature id
		}
	}

	getStrictConfigurationStatus(result, variables) {
		// TODO: refactor
		let configuration = [];

		if (result.decisions) {
			for (let i = 0; i < result.decisions.length; i++) {
				let dimacsVar = result.decisions[i];

				if (dimacsVar > 0) {
					configuration.push(variables[(dimacsVar - 1)]);
				}
				else {
					dimacsVar = -dimacsVar;
					configuration.push(`not ${variables[(dimacsVar - 1)]}`);
				}
			}
		}

		result.configuration = configuration;
		// TODO: delete result.decisions?

		return result;
	}

	executeFreeConfiguration(formulae) {
		return new Promise((resolve, reject) => {
			let dimacs = formulae[FormulaField.DIMACS];
			if (!dimacs) {
				reject("No DIMACS formula found.");
			}

			let configuration = formulae[FormulaField.CONFIGURATION];
			if (configuration) {
				dimacs = `${configuration}${dimacs}`;
			}
			TempFile.write(dimacs).then(file => {
				return this.execFile(file, CONFIG_FREE_ARGS, this.parseFreeConfigurationStatus);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	parseFreeConfigurationStatus(output) {
		return {
			valid: super.parseSAT(output),	// TODO: rename? -> concept
			buildable: this.parseBuildability(output)
		};
	}

	parseBuildability(output) {
		return output.search(/\bBUILDABLE\b/) > -1;
	}
}

module.exports = FMSAT;
