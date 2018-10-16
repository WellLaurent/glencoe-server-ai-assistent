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
		return new Promise((resolve, reject) => {
			let dimacs = formulae[FormulaField.DIMACS];
			if (!dimacs) {
				reject("No DIMACS formula found.");
			}

			let selectedVariables = formulae[FormulaField.SELECTED_VARIABLES];
			if (!selectedVariables) {
				reject("Missing selected variables.");
			}
			let deselectedVariables = formulae[FormulaField.DESELECTED_VARIABLES];
			if (!deselectedVariables) {
				reject("Missing deselected variables.");
			}
			let deadVariables = formulae[FormulaField.DEAD_VARIABLES];
			if (!deadVariables) {
				reject("Missing dead variables.");
			}
			dimacs = `${this.createDIMACSCommentsForConfiguration(selectedVariables, deselectedVariables, deadVariables)}${dimacs}`;

			TempFile.write(dimacs).then(file => {
				return this.execFile(file, mode === ConfigurationMode.MANUAL ? CHECK_CONFIG_ARGS : UPDATE_CONFIG_ARGS, mode === ConfigurationMode.MANUAL ? this.parseConfigurationStatus : this.parseConfiguration);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	createDIMACSCommentsForConfiguration(selectedVariables, deselectedVariables, deadVariables) {
		let commentLines = "";

		let numberOfDecisions = selectedVariables.length + deselectedVariables.length;
		commentLines += `c v${numberOfDecisions}`;

		for (let selectedVariable of selectedVariables) {
			commentLines += ` ${selectedVariable}`;
		}
		for (let deselectedVariable of deselectedVariables) {
			commentLines += ` -${deselectedVariable}`;
		}
		commentLines += "\n";

		commentLines += `c d${deadVariables.length}`;

		for (let deadVariable of deadVariables) {
			commentLines += ` ${deadVariable}`;
		}
		commentLines += "\n";

		return commentLines;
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
			deselected: decisions.filter(decision => decision < 0).map(decision => Math.abs(decision))
		};
	}
}

module.exports = Microsat;
