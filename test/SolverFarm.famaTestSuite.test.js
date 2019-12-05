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

	suite("Valid Product", () => {
		// TODO
		/*suite("VP-1", () => {
			Utils.runFamaTests("./test/models/fama/VM-1.gfm.json", ["A", "B"], true);
		});

		suite("VP-2", () => {
			Utils.runFamaTests("./test/models/fama/VM-1.gfm.json", ["A"], false);
		});

		suite("VP-3", () => {
			Utils.runFamaTests("./test/models/fama/VM-2.gfm.json", ["A"], true);
		});

		suite("VP-4", () => {
			Utils.runFamaTests("./test/models/fama/VM-2.gfm.json", ["A", "B"], true);
		});

		suite("VP-5", () => {
			Utils.runFamaTests("./test/models/fama/VM-3.gfm.json", ["A", "B"], true);
		});

		suite("VP-6", () => {
			Utils.runFamaTests("./test/models/fama/VM-3.gfm.json", ["A", "B", "C"], true);
		});

		suite("VP-7", () => {
			Utils.runFamaTests("./test/models/fama/VM-3.gfm.json", ["A"], false);
		});

		suite("VP-8", () => {
			Utils.runFamaTests("./test/models/fama/VM-4.gfm.json", ["A", "B"], true);
		});

		suite("VP-9", () => {
			Utils.runFamaTests("./test/models/fama/VM-4.gfm.json", ["A"], false);
		});

		suite("VP-10", () => {
			Utils.runFamaTests("./test/models/fama/VM-4.gfm.json", ["A", "B", "C"], false);
		});

		suite("VP-11", () => {
			Utils.runFamaTests("./test/models/fama/VM-5.gfm.json", ["A"], true);
		});

		suite("VP-12", () => {
			Utils.runFamaTests("./test/models/fama/VM-5.gfm.json", ["A", "B", "C"], true);
		});

		suite("VP-13", () => {
			Utils.runFamaTests("./test/models/fama/VM-6.gfm.json", ["A"], true);
		});

		suite("VP-14", () => {
			Utils.runFamaTests("./test/models/fama/VM-6.gfm.json", ["A", "C"], true);
		});

		suite("VP-15", () => {
			Utils.runFamaTests("./test/models/fama/VM-6.gfm.json", ["A", "B", "C"], false);
		});

		suite("VP-16", () => {
			Utils.runFamaTests("./test/models/fama/VM-7.gfm.json", ["A", "B"], true);
		});

		suite("VP-17", () => {
			Utils.runFamaTests("./test/models/fama/VM-7.gfm.json", ["A", "B", "C", "D", "E"], true);
		});

		suite("VP-18", () => {
			Utils.runFamaTests("./test/models/fama/VM-7.gfm.json", ["A"], false);
		});

		suite("VP-19", () => {
			Utils.runFamaTests("./test/models/fama/VM-8.gfm.json", ["A", "B", "C", "F"], true);
		});

		suite("VP-20", () => {
			Utils.runFamaTests("./test/models/fama/VM-8.gfm.json", ["A", "B", "C", "D", "E", "F", "G"], true);
		});

		suite("VP-21", () => {
			Utils.runFamaTests("./test/models/fama/VM-8.gfm.json", ["A", "B", "C"], false);
		});

		suite("VP-22", () => {
			Utils.runFamaTests("./test/models/fama/VM-9.gfm.json", ["A", "B", "D", "E"], true);
		});

		suite("VP-23", () => {
			Utils.runFamaTests("./test/models/fama/VM-9.gfm.json", ["A", "B", "C", "E", "G"], true);
		});

		suite("VP-24", () => {
			Utils.runFamaTests("./test/models/fama/VM-9.gfm.json", ["A", "B", "F"], false);
		});

		suite("VP-25", () => {
			Utils.runFamaTests("./test/models/fama/VM-9.gfm.json", ["A", "B", "C", "D", "E", "G"], false);
		});

		suite("VP-26", () => {
			Utils.runFamaTests("./test/models/fama/VM-10.gfm.json", ["A", "B", "C"], true);
		});

		suite("VP-27", () => {
			Utils.runFamaTests("./test/models/fama/VM-10.gfm.json", ["A", "B"], false);
		});

		suite("VP-28", () => {
			Utils.runFamaTests("./test/models/fama/VM-11.gfm.json", ["A"], false);
		});

		suite("VP-29", () => {
			Utils.runFamaTests("./test/models/fama/VM-12.gfm.json", ["A", "C"], true);
		});

		suite("VP-30", () => {
			Utils.runFamaTests("./test/models/fama/VM-12.gfm.json", ["A", "B", "C", "D", "E", "F", "G"], true);
		});

		suite("VP-31", () => {
			Utils.runFamaTests("./test/models/fama/VM-12.gfm.json", ["A"], false);
		});

		suite("VP-32", () => {
			Utils.runFamaTests("./test/models/fama/VM-13.gfm.json", ["A", "C"], true);
		});

		suite("VP-33", () => {
			Utils.runFamaTests("./test/models/fama/VM-13.gfm.json", ["A", "B", "D", "F", "G"], true);
		});

		suite("VP-34", () => {
			Utils.runFamaTests("./test/models/fama/VM-13.gfm.json", ["A"], false);
		});

		suite("VP-35", () => {
			Utils.runFamaTests("./test/models/fama/VM-13.gfm.json", ["A", "B", "D", "F", "E", "G"], false);
		});

		suite("VP-36", () => {
			Utils.runFamaTests("./test/models/fama/VM-14.gfm.json", ["A", "C", "D"], true);
		});

		suite("VP-37", () => {
			Utils.runFamaTests("./test/models/fama/VM-14.gfm.json", ["A", "B", "D", "E", "F", "G", "H"], true);
		});

		suite("VP-38", () => {
			Utils.runFamaTests("./test/models/fama/VM-14.gfm.json", ["A", "C"], false);
		});

		suite("VP-39", () => {
			Utils.runFamaTests("./test/models/fama/VM-14.gfm.json", ["A", "B", "D", "E", "F", "G", "H", "I"], false);
		});

		suite("VP-40", () => {
			Utils.runFamaTests("./test/models/fama/VM-15.gfm.json", ["A", "C"], true);
		});

		suite("VP-41", () => {
			Utils.runFamaTests("./test/models/fama/VM-15.gfm.json", ["A", "B", "C"], true);
		});

		suite("VP-42", () => {
			Utils.runFamaTests("./test/models/fama/VM-15.gfm.json", ["A"], false);
		});

		suite("VP-43", () => {
			Utils.runFamaTests("./test/models/fama/VM-16.gfm.json", ["A", "B"], true);
		});

		suite("VP-44", () => {
			Utils.runFamaTests("./test/models/fama/VM-16.gfm.json", ["A"], false);
		});

		suite("VP-45", () => {
			Utils.runFamaTests("./test/models/fama/VM-16.gfm.json", ["A", "B", "C"], false);
		});

		suite("VP-46", () => {
			Utils.runFamaTests("./test/models/fama/VM-17.gfm.json", ["A", "C"], true);
		});

		suite("VP-47", () => {
			Utils.runFamaTests("./test/models/fama/VM-17.gfm.json", ["A"], false);
		});

		suite("VP-48", () => {
			Utils.runFamaTests("./test/models/fama/VM-17.gfm.json", ["A", "B", "C"], false);
		});

		suite("VP-49", () => {
			Utils.runFamaTests("./test/models/fama/VM-18.gfm.json", ["A", "B"], true);
		});

		suite("VP-50", () => {
			Utils.runFamaTests("./test/models/fama/VM-18.gfm.json", ["A"], false);
		});

		suite("VP-51", () => {
			Utils.runFamaTests("./test/models/fama/VM-18.gfm.json", ["A", "B", "C"], false);
		});

		suite("VP-52", () => {
			Utils.runFamaTests("./test/models/fama/VM-19.gfm.json", ["A"], true);
		});

		suite("VP-53", () => {
			Utils.runFamaTests("./test/models/fama/VM-19.gfm.json", ["A", "C"], true);
		});

		suite("VP-54", () => {
			Utils.runFamaTests("./test/models/fama/VM-19.gfm.json", ["A", "B", "C"], false);
		});

		suite("VP-55", () => {
			Utils.runFamaTests("./test/models/fama/VM-20.gfm.json", ["A", "B", "D"], true);
		});

		suite("VP-56", () => {
			Utils.runFamaTests("./test/models/fama/VM-20.gfm.json", ["A", "B", "C", "E", "F", "G"], true);
		});

		suite("VP-57", () => {
			Utils.runFamaTests("./test/models/fama/VM-20.gfm.json", ["A", "B"], false);
		});

		suite("VP-58", () => {
			Utils.runFamaTests("./test/models/fama/VM-20.gfm.json", ["A", "B", "C", "D", "E", "F", "G"], false);
		});

		suite("VP-59", () => {
			Utils.runFamaTests("./test/models/fama/VM-2.gfm.json", ["B"], false);
		});

		suite("VP-60", () => {
			Utils.runFamaTests("./test/models/fama/VM-2.gfm.json", ["A", "H"], false);
		});

		suite("VP-61", () => {
			Utils.runFamaTests("./test/models/fama/VM-21.gfm.json", ["A", "D", "E"], false);
		});

		suite("VP-62", () => {
			Utils.runFamaTests("./test/models/fama/VM-24.gfm.json", ["A", "B", "E", "G", "H"], false);
		});

		suite("VP-63", () => {
			Utils.runFamaTests("./test/models/fama/VM-25.gfm.json", ["A", "C", "D"], false);
		});*/
	});

	suite("All Products", () => {
		// Glencoe does not support the enumeration of all products.
	});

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
