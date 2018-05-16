const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaField = glencoe.FormulaField;

const DIMACSSolver = require("../DIMACSSolver");
const TempFile = require("../TempFile");

const CMD = "clasp";
const SAT_ARGS = ["--verbose=0"];
const HASHSAT_ARGS = SAT_ARGS.concat(["--models=0"]);

class Clasp extends DIMACSSolver {
	constructor() {
		super("clasp", CMD);

		this.addCheck(Check.CONSISTENCY, this.checkConsistency);
		this.addCheck(Check.COMMONFEATURES, this.checkCommonFeatures);
		this.addCheck(Check.DEADFEATURES, this.checkDeadFeatures);
		this.addCheck(Check.POSSIBLECONFIGURATIONS, this.checkPossibleConfigurations);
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

	checkPossibleConfigurations(formulae) {
		return new Promise((resolve, reject) => {
			let dimacs = formulae[FormulaField.DIMACS] || formulae[FormulaField.DIMACS_TSEITIN];
			if (!dimacs) {
				reject("No DIMACS formula found.");
			}

			TempFile.write(dimacs).then(file => {
				return this.spawnFile(file, HASHSAT_ARGS, this.parseHASHSAT);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	parseHASHSAT(output) {
		const SAT = "SATISFIABLE";

		if (output.includes(SAT)) {
			return (output.match(/0$/gm) || []).length;
		}
		else {
			return super.parseHASHSAT(output);
		}
	}
}

module.exports = Clasp;
