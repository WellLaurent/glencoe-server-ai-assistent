const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaField = glencoe.FormulaField;

const SATSolver = require("../SATSolver");
const TempFile = require("../TempFile");

const CMD = "clasp";
const SAT_ARGS = ["--verbose=0"];
const SHARPSAT_ARGS = SAT_ARGS.concat(["--models=0"]);

class Clasp extends SATSolver {
	constructor() {
		super("clasp", CMD);

		this.addCheck(Check.CONSISTENCY, this.checkConsistency);
		this.addCheck(Check.CONJECTURES, this.checkConjectures);
		this.addCheck(Check.COMMONFEATURES, this.checkCommonFeatures);
		this.addCheck(Check.DEADFEATURES, this.checkDeadFeatures);
		this.addCheck(Check.POSSIBLECONFIGURATIONS, this.checkPossibleConfigurations);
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

	checkPossibleConfigurations(formulae) {
		return new Promise((resolve, reject) => {
			let dimacs = formulae[FormulaField.DIMACS];
			if (!dimacs) {
				reject(SATSolver.DIMACS_NOT_FOUND);
			}

			TempFile.write(dimacs).then(file => {
				return this.spawnFile(file, SHARPSAT_ARGS, this.parseSHARPSAT);
			}).then(result => {
				resolve(result);
			}).catch(reason => {
				reject(reason);
			});
		});
	}

	parseSHARPSAT(output) {
		const SAT = "SATISFIABLE";

		if (output.includes(SAT)) {
			return (output.match(/0$/gm) || []).length;
		}
		else {
			return super.parseSHARPSAT(output);
		}
	}
}

module.exports = Clasp;
