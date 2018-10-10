const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const ConfigurationMode = glencoe.ConfigurationMode;
const FormulaField = glencoe.FormulaField;

const DIMACSSolver = require("../DIMACSSolver");
const TempFile = require("../TempFile");

const CMD = "microsat";
const SAT_ARGS = [];
const CHECK_CONFIG_ARGS = ["--status"];
const UPDATE_CONFIG_ARGS = ["--propagate"];

class Microsat extends DIMACSSolver {
	constructor() {
		super("microsat", CMD);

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

	configure(mode, formulae) {
		return mode === ConfigurationMode.MANUAL ? this.checkConfiguration(formulae) : this.updateConfiguration(formulae);
	}

	checkConfiguration(formulae) {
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
				return this.execFile(file, CHECK_CONFIG_ARGS, this.parseConfigurationStatus);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	updateConfiguration(formulae) {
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
				dimacs = `${configuration}${dimacs}`;
			}

			TempFile.write(dimacs).then(file => {
				return this.execFile(file, UPDATE_CONFIG_ARGS, this.parseConfiguration);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	parseConfiguration(output) {
		let result = this.parseConfigurationStatus(output);
		result.decisions = this.parseConfigurationDecisions(output);
		return result;
	}

	parseConfigurationStatus(output) {
		let status = output.match(/^s ([A-Z])+$/m);
		if (!status || status.length !== 4) {
			throw new Error("Unable to determine configuration status.");
		}
		return {
			status: status[1]
		};
	}

	parseConfigurationDecisions(output) {
		const DECISIONS_LINE_PREFIX = "v ";
		const SEPARATOR = " ";

		if (!output.includes(DECISIONS_LINE_PREFIX)) {
			throw new Error("Unable to determine configuration decisions.");
		}
		let decisions = ((output.substring(output.search(DECISIONS_LINE_PREFIX) + DECISIONS_LINE_PREFIX.length)).split(SEPARATOR)).map(variableIndex => parseInt(variableIndex));
		return {
			selected: decisions.filter(decision => decision > 0),
			deselected: decisions.filter(decision => decision < 0)
		};
	}
}

module.exports = Microsat;
