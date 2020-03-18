const glencoe = require("glencoe-lib");
const Analysis = glencoe.Analysis;
const ConfigurationMode = glencoe.ConfigurationMode;
const FormulaField = glencoe.FormulaField;

const SATSolver = require("../SATSolver");

const CMD = "microsat";
const SAT_ARGS = [];
const EDIT_CONFIG_ARGS = ["--propagate"];
const CHECK_CONFIG_ARGS = ["--status"];

class Microsat extends SATSolver {
	constructor() {
		super("microsat", CMD);

		this.addAnalysis(Analysis.CONSISTENCY, this.checkConsistency);
		this.addAnalysis(Analysis.CONJECTURES, this.checkConjectures);
		this.addAnalysis(Analysis.COMMONFEATURES, this.checkCommonFeatures);
		this.addAnalysis(Analysis.DEADFEATURES, this.checkDeadFeatures);
		this.addAnalysis(Analysis.ATOMICSETS, this.checkAtomicSets);
	}

	checkConsistency(formulae) {
		return super.checkConsistency(formulae, SAT_ARGS);
	}

	checkConjectures(formulae) {
		return super.checkConjectures(formulae, SAT_ARGS);
	}

	checkCommonFeatures(formulae) {
		return super.checkCommonFeatures(formulae, SAT_ARGS);
	}

	checkDeadFeatures(formulae) {
		return super.checkDeadFeatures(formulae, SAT_ARGS);
	}

	checkAtomicSets(formulae) {
		return super.checkAtomicSets(formulae, SAT_ARGS);
	}

	configure(mode, formulae) {
		let dimacs = formulae[FormulaField.DIMACS];
		if (!dimacs) {
			return Promise.reject(SATSolver.DIMACS_NOT_FOUND);
		}

		let selectedVariables = formulae[FormulaField.USER_SELECTED_VARIABLES];
		if (!selectedVariables) {
			return Promise.reject(SATSolver.SELECTED_VARIABLES_NOT_FOUND);
		}

		let deselectedVariables = formulae[FormulaField.USER_DESELECTED_VARIABLES];
		if (!deselectedVariables) {
			return Promise.reject(SATSolver.DESELECTED_VARIABLES_NOT_FOUND);
		}

		let deadVariables = formulae[FormulaField.DEAD_VARIABLES];
		if (!deadVariables) {
			return Promise.reject(SATSolver.DEAD_VARIABLES_NOT_FOUND);
		}

		dimacs = `${this.createDIMACSCommentsForConfiguration(selectedVariables, deselectedVariables, deadVariables)}${dimacs}`;

		return this.exec(dimacs, mode === ConfigurationMode.AUTOMATIC ? EDIT_CONFIG_ARGS : CHECK_CONFIG_ARGS, mode === ConfigurationMode.AUTOMATIC ? this.parseConfiguration : this.parseConfigurationStatus);
	}

	createDIMACSCommentsForConfiguration(selectedVariables, deselectedVariables, deadVariables) {
		let commentLines = "";

		commentLines += `c v${selectedVariables.length + deselectedVariables.length}`;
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
		let status = output.match(/^s ([A-Z]+)$/m);
		if (!(status && status.length === 2)) {
			throw new Error("Unable to determine configuration status");
		}
		return {
			status: status[1],
		};
	}

	parseConfigurationDecisions(output) {
		const SEPARATOR = " ";

		let decisions = output.match(/^v (.*)$/m);
		if (!decisions || decisions.length !== 2) {
			throw new Error("Unable to determine configuration decisions");
		}

		decisions = decisions[1].split(SEPARATOR).map(variableIndex => parseInt(variableIndex));

		return {
			selected: decisions.filter(decision => decision > 0),
			deselected: decisions.filter(decision => decision < 0).map(decision => Math.abs(decision)),
		};
	}
}

module.exports = Microsat;
