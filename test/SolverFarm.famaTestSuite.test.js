const BigNumber = require("bignumber.js");

const glencoe = require("glencoe-lib");
const Check = glencoe.Check;

const Utils = require("./Utils");
const SolverFarm = require("../src/solver/SolverFarm");

const License = require("../src/License");
License.disable();

suite("FaMa Test Suite v1.2", function () {
	this.timeout(SolverFarm.getTimeout() * 1.1);

	suite("Void Feature Model (Consistency)", () => {
		suite("VM-1", () => {
			Utils.runFamaTests("./test/models/fama/VM-1.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-2", () => {
			Utils.runFamaTests("./test/models/fama/VM-2.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-3", () => {
			Utils.runFamaTests("./test/models/fama/VM-3.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-4", () => {
			Utils.runFamaTests("./test/models/fama/VM-4.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-5", () => {
			Utils.runFamaTests("./test/models/fama/VM-5.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-6", () => {
			Utils.runFamaTests("./test/models/fama/VM-6.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-7", () => {
			Utils.runFamaTests("./test/models/fama/VM-7.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-8", () => {
			Utils.runFamaTests("./test/models/fama/VM-8.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-9", () => {
			Utils.runFamaTests("./test/models/fama/VM-9.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-10", () => {
			Utils.runFamaTests("./test/models/fama/VM-10.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-11", () => {
			Utils.runFamaTests("./test/models/fama/VM-11.gfm.json", Check.CONSISTENCY, false);
		});

		suite("VM-12", () => {
			Utils.runFamaTests("./test/models/fama/VM-12.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-13", () => {
			Utils.runFamaTests("./test/models/fama/VM-13.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-14", () => {
			Utils.runFamaTests("./test/models/fama/VM-14.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-15", () => {
			Utils.runFamaTests("./test/models/fama/VM-15.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-16", () => {
			Utils.runFamaTests("./test/models/fama/VM-16.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-17", () => {
			Utils.runFamaTests("./test/models/fama/VM-17.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-18", () => {
			Utils.runFamaTests("./test/models/fama/VM-18.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-19", () => {
			Utils.runFamaTests("./test/models/fama/VM-19.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-20", () => {
			Utils.runFamaTests("./test/models/fama/VM-20.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-21", () => {
			Utils.runFamaTests("./test/models/fama/VM-21.gfm.json", Check.CONSISTENCY, false);
		});

		suite("VM-22", () => {
			Utils.runFamaTests("./test/models/fama/VM-22.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-23", () => {
			Utils.runFamaTests("./test/models/fama/VM-23.gfm.json", Check.CONSISTENCY, false);
		});

		suite("VM-24", () => {
			Utils.runFamaTests("./test/models/fama/VM-24.gfm.json", Check.CONSISTENCY, false);
		});
	});

	// TODO: VP

	// TODO: AP

	suite("Number of Products (Possible Configurations)", () => {
		suite("NP-1", () => {
			Utils.runFamaTests("./test/models/fama/VM-1.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(1));
		});

		suite("NP-2", () => {
			Utils.runFamaTests("./test/models/fama/VM-2.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-3", () => {
			Utils.runFamaTests("./test/models/fama/VM-3.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(3));
		});

		suite("NP-4", () => {
			Utils.runFamaTests("./test/models/fama/VM-4.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-5", () => {
			Utils.runFamaTests("./test/models/fama/VM-5.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(3));
		});

		suite("NP-6", () => {
			Utils.runFamaTests("./test/models/fama/VM-6.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(3));
		});

		suite("NP-7", () => {
			Utils.runFamaTests("./test/models/fama/VM-7.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(4));
		});

		suite("NP-8", () => {
			Utils.runFamaTests("./test/models/fama/VM-8.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(9));
		});

		suite("NP-9", () => {
			Utils.runFamaTests("./test/models/fama/VM-9.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(4));
		});

		suite("NP-10", () => {
			Utils.runFamaTests("./test/models/fama/VM-10.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(1));
		});

		suite("NP-11", () => {
			Utils.runFamaTests("./test/models/fama/VM-11.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(0));
		});

		suite("NP-12", () => {
			Utils.runFamaTests("./test/models/fama/VM-12.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(20));
		});

		suite("NP-13", () => {
			Utils.runFamaTests("./test/models/fama/VM-13.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(9));
		});

		suite("NP-14", () => {
			Utils.runFamaTests("./test/models/fama/VM-14.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(20));
		});

		suite("NP-15", () => {
			Utils.runFamaTests("./test/models/fama/VM-15.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-16", () => {
			Utils.runFamaTests("./test/models/fama/VM-16.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-17", () => {
			Utils.runFamaTests("./test/models/fama/VM-17.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(1));
		});

		suite("NP-18", () => {
			Utils.runFamaTests("./test/models/fama/VM-18.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-19", () => {
			Utils.runFamaTests("./test/models/fama/VM-19.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-20", () => {
			Utils.runFamaTests("./test/models/fama/VM-20.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(4));
		});

		suite("NP-21", () => {
			Utils.runFamaTests("./test/models/fama/VM-24.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(0));
		});
	});

	suite("Variability", () => {
		let variability = new glencoe.Variability();

		suite("V-1", () => {
			Utils.runFamaTests("./test/models/fama/VM-1.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variability,
				expected: 0.33
			});
		});

		suite("V-2", () => {
			Utils.runFamaTests("./test/models/fama/VM-2.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variability,
				expected: 0.66
			});
		});

		suite("V-3", () => {
			Utils.runFamaTests("./test/models/fama/VM-3.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variability,
				expected: 0.42
			});
		});

		suite("V-4", () => {
			Utils.runFamaTests("./test/models/fama/VM-4.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variability,
				expected: 0.28
			});
		});

		suite("V-5", () => {
			Utils.runFamaTests("./test/models/fama/VM-5.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variability,
				expected: 0.42
			});
		});

		suite("V-6", () => {
			Utils.runFamaTests("./test/models/fama/VM-6.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variability,
				expected: 0.42
			});
		});

		suite("V-7", () => {
			Utils.runFamaTests("./test/models/fama/VM-7.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variability,
				expected: 0.12
			});
		});

		// V-8 and V-9 cannot pass because the number of features differs due to emulation of unsupported type-mixed feature children.
		/*suite("V-8", () => {
			Utils.runFamaTests("./test/models/fama/VM-8.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variabilityMetric,
				expected: 0.07
			});
		});

		suite("V-9", () => {
			Utils.runFamaTests("./test/models/fama/VM-9.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variabilityMetric,
				expected: 0.03
			});
		});*/

		suite("V-10", () => {
			Utils.runFamaTests("./test/models/fama/VM-10.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variability,
				expected: 0.14
			});
		});

		suite("V-11", () => {
			Utils.runFamaTests("./test/models/fama/VM-11.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variability,
				expected: 0
			});
		});

		// V-12 - V14 cannot pass because the number of features differs due to emulation of unsupported type-mixed feature children.
		/*suite("V-12", () => {
			Utils.runFamaTests("./test/models/fama/VM-12.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variabilityMetric,
				expected: 0.15
			});
		});

		suite("V-13", () => {
			Utils.runFamaTests("./test/models/fama/VM-13.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variabilityMetric,
				expected: 0.07
			});
		});

		suite("V-14", () => {
			Utils.runFamaTests("./test/models/fama/VM-14.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variabilityMetric,
				expected: 0.03
			});
		});*/

		suite("V-15", () => {
			Utils.runFamaTests("./test/models/fama/VM-15.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variability,
				expected: 0.28
			});
		});

		suite("V-16", () => {
			Utils.runFamaTests("./test/models/fama/VM-16.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variability,
				expected: 0.28
			});
		});

		suite("V-17", () => {
			Utils.runFamaTests("./test/models/fama/VM-17.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variability,
				expected: 0.14
			});
		});

		suite("V-18", () => {
			Utils.runFamaTests("./test/models/fama/VM-18.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variability,
				expected: 0.28
			});
		});

		suite("V-19", () => {
			Utils.runFamaTests("./test/models/fama/VM-19.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variability,
				expected: 0.28
			});
		});

		suite("V-20", () => {
			Utils.runFamaTests("./test/models/fama/VM-20.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variability,
				expected: 0.03
			});
		});

		suite("V-21", () => {
			Utils.runFamaTests("./test/models/fama/VM-24.gfm.json", Check.POSSIBLECONFIGURATIONS, null, {
				metric: variability,
				expected: 0
			});
		});
	});

	suite("Commonality", () => {
		let commonality = new glencoe.Commonality();

		suite("C-1", () => {
			Utils.runFamaTests("./test/models/fama/VM-1.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 1
			});
		});

		suite("C-2", () => {
			Utils.runFamaTests("./test/models/fama/VM-2.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0.5
			});
		});

		suite("C-3", () => {
			Utils.runFamaTests("./test/models/fama/VM-3.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0.66
			});
		});

		suite("C-4", () => {
			Utils.runFamaTests("./test/models/fama/VM-4.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0.5
			});
		});

		suite("C-5", () => {
			Utils.runFamaTests("./test/models/fama/VM-5.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0.33
			});
		});

		suite("C-6", () => {
			Utils.runFamaTests("./test/models/fama/VM-5.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "C",
				expected: 0.66
			});
		});

		suite("C-7", () => {
			Utils.runFamaTests("./test/models/fama/VM-6.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0.33
			});
		});

		suite("C-8", () => {
			Utils.runFamaTests("./test/models/fama/VM-7.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "E",
				expected: 0.5
			});
		});

		suite("C-9", () => {
			Utils.runFamaTests("./test/models/fama/VM-7.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 1
			});
		});

		suite("C-10", () => {
			Utils.runFamaTests("./test/models/fama/VM-8.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "F",
				expected: 0.66
			});
		});

		suite("C-11", () => {
			Utils.runFamaTests("./test/models/fama/VM-8.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 1
			});
		});

		suite("C-12", () => {
			Utils.runFamaTests("./test/models/fama/VM-9.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "G",
				expected: 0.5
			});
		});

		suite("C-13", () => {
			Utils.runFamaTests("./test/models/fama/VM-9.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 1
			});
		});

		suite("C-14", () => {
			Utils.runFamaTests("./test/models/fama/VM-10.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 1
			});
		});

		suite("C-15", () => {
			Utils.runFamaTests("./test/models/fama/VM-11.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0
			});
		});

		suite("C-16", () => {
			Utils.runFamaTests("./test/models/fama/VM-12.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "G",
				expected: 0.4
			});
		});

		suite("C-17", () => {
			Utils.runFamaTests("./test/models/fama/VM-12.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "C",
				expected: 0.8
			});
		});

		suite("C-18", () => {
			Utils.runFamaTests("./test/models/fama/VM-13.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "E",
				expected: 0.33
			});
		});

		suite("C-19", () => {
			Utils.runFamaTests("./test/models/fama/VM-13.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "D",
				expected: 0.66
			});
		});

		suite("C-20", () => {
			Utils.runFamaTests("./test/models/fama/VM-14.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "C",
				expected: 0.25
			});
		});

		suite("C-21", () => {
			Utils.runFamaTests("./test/models/fama/VM-14.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "E",
				expected: 0.8
			});
		});

		suite("C-22", () => {
			Utils.runFamaTests("./test/models/fama/VM-15.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0.5
			});
		});

		suite("C-23", () => {
			Utils.runFamaTests("./test/models/fama/VM-15.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "C",
				expected: 1
			});
		});

		suite("C-24", () => {
			Utils.runFamaTests("./test/models/fama/VM-16.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "C",
				expected: 0.5
			});
		});

		suite("C-25", () => {
			Utils.runFamaTests("./test/models/fama/VM-17.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0
			});
		});

		suite("C-26", () => {
			Utils.runFamaTests("./test/models/fama/VM-17.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "C",
				expected: 1
			});
		});

		suite("C-27", () => {
			Utils.runFamaTests("./test/models/fama/VM-18.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0.5
			});
		});

		suite("C-28", () => {
			Utils.runFamaTests("./test/models/fama/VM-19.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0
			});
		});

		suite("C-29", () => {
			Utils.runFamaTests("./test/models/fama/VM-19.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "C",
				expected: 0.5
			});
		});

		suite("C-30", () => {
			Utils.runFamaTests("./test/models/fama/VM-20.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "G",
				expected: 0.25
			});
		});

		suite("C-31", () => {
			Utils.runFamaTests("./test/models/fama/VM-20.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 1
			});
		});

		// C-32 cannot pass because evaluating a metric's value for a non-existent feature shall be indicated null value
		/*suite("C-32", () => {
			Utils.runFamaTests("./test/models/fama/VM-2.gfm.json", Check.COMMONALITIES, null, {
				metric: commonalityMetric,
				featureId: "C",
				expected: 0
			});
		})*/

		suite("C-33", () => {
			Utils.runFamaTests("./test/models/fama/VM-24.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "A",
				expected: 0
			});

			Utils.runFamaTests("./test/models/fama/VM-24.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0
			});

			Utils.runFamaTests("./test/models/fama/VM-24.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "C",
				expected: 0
			});

			Utils.runFamaTests("./test/models/fama/VM-24.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "D",
				expected: 0
			});

			Utils.runFamaTests("./test/models/fama/VM-24.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "E",
				expected: 0
			});

			Utils.runFamaTests("./test/models/fama/VM-24.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "F",
				expected: 0
			});

			Utils.runFamaTests("./test/models/fama/VM-24.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "G",
				expected: 0
			});

			Utils.runFamaTests("./test/models/fama/VM-24.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "H",
				expected: 0
			});
		});
	});

	suite("Dead Features", () => {
		suite("DF-1", () => {
			Utils.runFamaTests("./test/models/fama/DF-1.gfm.json", Check.DEADFEATURES, ["D"]);
		});

		suite("DF-2", () => {
			Utils.runFamaTests("./test/models/fama/DF-2.gfm.json", Check.DEADFEATURES, ["E"]);
		});

		suite("DF-3", () => {
			Utils.runFamaTests("./test/models/fama/DF-3.gfm.json", Check.DEADFEATURES, ["D"]);
		});

		suite("DF-4", () => {
			Utils.runFamaTests("./test/models/fama/DF-4.gfm.json", Check.DEADFEATURES, ["C"]);
		});

		suite("DF-5", () => {
			Utils.runFamaTests("./test/models/fama/DF-5.gfm.json", Check.DEADFEATURES, ["A", "B", "C"]);
		});

		suite("DF-6", () => {
			Utils.runFamaTests("./test/models/fama/DF-6.gfm.json", Check.DEADFEATURES, ["B"]);
		});

		suite("DF-7", () => {
			Utils.runFamaTests("./test/models/fama/DF-7.gfm.json", Check.DEADFEATURES, ["A", "B"]);
		});

		suite("DF-8", () => {
			Utils.runFamaTests("./test/models/fama/DF-8.gfm.json", Check.DEADFEATURES, ["B"]);
		});

		suite("DF-9", () => {
			Utils.runFamaTests("./test/models/fama/DF-9.gfm.json", Check.DEADFEATURES, ["E"]);
		});
	});
});
