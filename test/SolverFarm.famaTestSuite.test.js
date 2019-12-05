const BigNumber = require("bignumber.js");

const glencoe = require("glencoe-lib");
const Check = glencoe.Check;

const FaMaUtils = require("./FaMaUtils");
const SolverFarm = require("../src/solver/SolverFarm");

const License = require("../src/License");
License.disable();

suite("FaMa Test Suite v1.2", function () {
	this.timeout(SolverFarm.getTimeout() * 1.1);

	suite("Void Feature Model (Consistency)", () => {
		suite("VM-1", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-1.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-2", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-2.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-3", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-3.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-4", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-4.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-5", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-5.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-6", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-6.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-7", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-7.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-8", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-8.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-9", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-9.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-10", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-10.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-11", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-11.gfm.json", Check.CONSISTENCY, false);
		});

		suite("VM-12", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-12.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-13", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-13.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-14", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-14.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-15", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-15.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-16", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-16.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-17", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-17.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-18", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-18.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-19", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-19.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-20", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-20.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-21", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-21.gfm.json", Check.CONSISTENCY, false);
		});

		suite("VM-22", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-22.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-23", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-23.gfm.json", Check.CONSISTENCY, false);
		});

		suite("VM-24", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-24.gfm.json", Check.CONSISTENCY, false);
		});
	});

	suite("Valid Product", () => {
		// TODO
		/*suite("VP-1", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-1.gfm.json", ["A", "B"], true);
		});

		suite("VP-2", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-1.gfm.json", ["A"], false);
		});

		suite("VP-3", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-2.gfm.json", ["A"], true);
		});

		suite("VP-4", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-2.gfm.json", ["A", "B"], true);
		});

		suite("VP-5", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-3.gfm.json", ["A", "B"], true);
		});

		suite("VP-6", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-3.gfm.json", ["A", "B", "C"], true);
		});

		suite("VP-7", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-3.gfm.json", ["A"], false);
		});

		suite("VP-8", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-4.gfm.json", ["A", "B"], true);
		});

		suite("VP-9", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-4.gfm.json", ["A"], false);
		});

		suite("VP-10", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-4.gfm.json", ["A", "B", "C"], false);
		});

		suite("VP-11", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-5.gfm.json", ["A"], true);
		});

		suite("VP-12", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-5.gfm.json", ["A", "B", "C"], true);
		});

		suite("VP-13", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-6.gfm.json", ["A"], true);
		});

		suite("VP-14", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-6.gfm.json", ["A", "C"], true);
		});

		suite("VP-15", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-6.gfm.json", ["A", "B", "C"], false);
		});

		suite("VP-16", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-7.gfm.json", ["A", "B"], true);
		});

		suite("VP-17", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-7.gfm.json", ["A", "B", "C", "D", "E"], true);
		});

		suite("VP-18", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-7.gfm.json", ["A"], false);
		});

		suite("VP-19", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-8.gfm.json", ["A", "B", "C", "F"], true);
		});

		suite("VP-20", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-8.gfm.json", ["A", "B", "C", "D", "E", "F", "G"], true);
		});

		suite("VP-21", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-8.gfm.json", ["A", "B", "C"], false);
		});

		suite("VP-22", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-9.gfm.json", ["A", "B", "D", "E"], true);
		});

		suite("VP-23", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-9.gfm.json", ["A", "B", "C", "E", "G"], true);
		});

		suite("VP-24", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-9.gfm.json", ["A", "B", "F"], false);
		});

		suite("VP-25", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-9.gfm.json", ["A", "B", "C", "D", "E", "G"], false);
		});

		suite("VP-26", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-10.gfm.json", ["A", "B", "C"], true);
		});

		suite("VP-27", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-10.gfm.json", ["A", "B"], false);
		});

		suite("VP-28", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-11.gfm.json", ["A"], false);
		});

		suite("VP-29", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-12.gfm.json", ["A", "C"], true);
		});

		suite("VP-30", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-12.gfm.json", ["A", "B", "C", "D", "E", "F", "G"], true);
		});

		suite("VP-31", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-12.gfm.json", ["A"], false);
		});

		suite("VP-32", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-13.gfm.json", ["A", "C"], true);
		});

		suite("VP-33", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-13.gfm.json", ["A", "B", "D", "F", "G"], true);
		});

		suite("VP-34", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-13.gfm.json", ["A"], false);
		});

		suite("VP-35", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-13.gfm.json", ["A", "B", "D", "F", "E", "G"], false);
		});

		suite("VP-36", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-14.gfm.json", ["A", "C", "D"], true);
		});

		suite("VP-37", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-14.gfm.json", ["A", "B", "D", "E", "F", "G", "H"], true);
		});

		suite("VP-38", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-14.gfm.json", ["A", "C"], false);
		});

		suite("VP-39", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-14.gfm.json", ["A", "B", "D", "E", "F", "G", "H", "I"], false);
		});

		suite("VP-40", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-15.gfm.json", ["A", "C"], true);
		});

		suite("VP-41", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-15.gfm.json", ["A", "B", "C"], true);
		});

		suite("VP-42", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-15.gfm.json", ["A"], false);
		});

		suite("VP-43", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-16.gfm.json", ["A", "B"], true);
		});

		suite("VP-44", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-16.gfm.json", ["A"], false);
		});

		suite("VP-45", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-16.gfm.json", ["A", "B", "C"], false);
		});

		suite("VP-46", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-17.gfm.json", ["A", "C"], true);
		});

		suite("VP-47", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-17.gfm.json", ["A"], false);
		});

		suite("VP-48", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-17.gfm.json", ["A", "B", "C"], false);
		});

		suite("VP-49", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-18.gfm.json", ["A", "B"], true);
		});

		suite("VP-50", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-18.gfm.json", ["A"], false);
		});

		suite("VP-51", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-18.gfm.json", ["A", "B", "C"], false);
		});

		suite("VP-52", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-19.gfm.json", ["A"], true);
		});

		suite("VP-53", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-19.gfm.json", ["A", "C"], true);
		});

		suite("VP-54", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-19.gfm.json", ["A", "B", "C"], false);
		});

		suite("VP-55", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-20.gfm.json", ["A", "B", "D"], true);
		});

		suite("VP-56", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-20.gfm.json", ["A", "B", "C", "E", "F", "G"], true);
		});

		suite("VP-57", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-20.gfm.json", ["A", "B"], false);
		});

		suite("VP-58", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-20.gfm.json", ["A", "B", "C", "D", "E", "F", "G"], false);
		});

		suite("VP-59", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-2.gfm.json", ["B"], false);
		});

		suite("VP-60", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-2.gfm.json", ["A", "H"], false);
		});

		suite("VP-61", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-21.gfm.json", ["A", "D", "E"], false);
		});

		suite("VP-62", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-24.gfm.json", ["A", "B", "E", "G", "H"], false);
		});

		suite("VP-63", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-25.gfm.json", ["A", "C", "D"], false);
		});*/
	});

	suite("All Products", () => {
		// Glencoe does not support the enumeration of all products.
	});

	suite("Number of Products (Possible Configurations)", () => {
		suite("NP-1", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-1.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(1));
		});

		suite("NP-2", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-2.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-3", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-3.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(3));
		});

		suite("NP-4", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-4.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-5", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-5.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(3));
		});

		suite("NP-6", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-6.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(3));
		});

		suite("NP-7", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-7.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(4));
		});

		suite("NP-8", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-8.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(9));
		});

		suite("NP-9", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-9.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(4));
		});

		suite("NP-10", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-10.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(1));
		});

		suite("NP-11", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-11.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(0));
		});

		suite("NP-12", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-12.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(20));
		});

		suite("NP-13", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-13.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(9));
		});

		suite("NP-14", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-14.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(20));
		});

		suite("NP-15", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-15.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-16", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-16.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-17", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-17.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(1));
		});

		suite("NP-18", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-18.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-19", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-19.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-20", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-20.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(4));
		});

		suite("NP-21", () => {
			FaMaUtils.testCheckResult("./test/models/fama/VM-24.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(0));
		});
	});

	suite("Variability", () => {
		let variability = new glencoe.Variability();

		suite("V-1", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-1.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.33);
		});

		suite("V-2", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-2.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.66);
		});

		suite("V-3", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-3.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.42);
		});

		suite("V-4", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-4.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.28);
		});

		suite("V-5", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-5.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.42);
		});

		suite("V-6", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-6.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.42);
		});

		suite("V-7", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-7.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.12);
		});

		// V-8 and V-9 cannot pass because the number of features differs due to emulation of unsupported type-mixed feature children.
		/*suite("V-8", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-8.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.07);
		});

		suite("V-9", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-9.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.03);
		});*/

		suite("V-10", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-10.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.14);
		});

		suite("V-11", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-11.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0);
		});

		// V-12 - V14 cannot pass because the number of features differs due to emulation of unsupported type-mixed feature children.
		/*suite("V-12", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-12.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.15);
		});

		suite("V-13", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-13.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.07);
		});

		suite("V-14", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-14.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.03);
		});*/

		suite("V-15", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-15.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.28);
		});

		suite("V-16", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-16.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.28);
		});

		suite("V-17", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-17.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.14);
		});

		suite("V-18", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-18.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.28);
		});

		suite("V-19", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-19.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.28);
		});

		suite("V-20", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-20.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0.03);
		});

		suite("V-21", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-24.gfm.json", Check.POSSIBLECONFIGURATIONS, variability, 0);
		});
	});

	suite("Commonality", () => {
		let commonality = new glencoe.Commonality();

		suite("C-1", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-1.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 1
			});
		});

		suite("C-2", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-2.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0.5
			});
		});

		suite("C-3", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-3.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0.66
			});
		});

		suite("C-4", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-4.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0.5
			});
		});

		suite("C-5", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-5.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0.33
			});
		});

		suite("C-6", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-5.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "C",
				expected: 0.66
			});
		});

		suite("C-7", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-6.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0.33
			});
		});

		suite("C-8", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-7.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "E",
				expected: 0.5
			});
		});

		suite("C-9", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-7.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 1
			});
		});

		suite("C-10", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-8.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "F",
				expected: 0.66
			});
		});

		suite("C-11", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-8.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 1
			});
		});

		suite("C-12", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-9.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "G",
				expected: 0.5
			});
		});

		suite("C-13", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-9.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 1
			});
		});

		suite("C-14", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-10.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 1
			});
		});

		suite("C-15", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-11.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0
			});
		});

		suite("C-16", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-12.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "G",
				expected: 0.4
			});
		});

		suite("C-17", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-12.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "C",
				expected: 0.8
			});
		});

		suite("C-18", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-13.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "E",
				expected: 0.33
			});
		});

		suite("C-19", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-13.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "D",
				expected: 0.66
			});
		});

		suite("C-20", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-14.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "C",
				expected: 0.25
			});
		});

		suite("C-21", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-14.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "E",
				expected: 0.8
			});
		});

		suite("C-22", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-15.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0.5
			});
		});

		suite("C-23", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-15.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "C",
				expected: 1
			});
		});

		suite("C-24", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-16.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "C",
				expected: 0.5
			});
		});

		suite("C-25", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-17.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0
			});
		});

		suite("C-26", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-17.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "C",
				expected: 1
			});
		});

		suite("C-27", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-18.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0.5
			});
		});

		suite("C-28", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-19.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0
			});
		});

		suite("C-29", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-19.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "C",
				expected: 0.5
			});
		});

		suite("C-30", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-20.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "G",
				expected: 0.25
			});
		});

		suite("C-31", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-20.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 1
			});
		});

		// C-32 cannot pass because evaluating a metric's value for a non-existent feature shall be indicated null value
		/*suite("C-32", () => {
			FaMaUtils.runFamaTests("./test/models/fama/VM-2.gfm.json", Check.COMMONALITIES, null, {
				metric: commonalityMetric,
				featureId: "C",
				expected: 0
			});
		})*/

		suite("C-33", () => {
			FaMaUtils.testMetricValue("./test/models/fama/VM-24.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "A",
				expected: 0
			});

			FaMaUtils.testMetricValue("./test/models/fama/VM-24.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "B",
				expected: 0
			});

			FaMaUtils.testMetricValue("./test/models/fama/VM-24.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "C",
				expected: 0
			});

			FaMaUtils.testMetricValue("./test/models/fama/VM-24.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "D",
				expected: 0
			});

			FaMaUtils.testMetricValue("./test/models/fama/VM-24.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "E",
				expected: 0
			});

			FaMaUtils.testMetricValue("./test/models/fama/VM-24.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "F",
				expected: 0
			});

			FaMaUtils.testMetricValue("./test/models/fama/VM-24.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "G",
				expected: 0
			});

			FaMaUtils.testMetricValue("./test/models/fama/VM-24.gfm.json", Check.COMMONALITIES, null, {
				metric: commonality,
				featureId: "H",
				expected: 0
			});
		});
	});

	suite("Dead Features", () => {
		suite("DF-1", () => {
			FaMaUtils.testCheckResult("./test/models/fama/DF-1.gfm.json", Check.DEADFEATURES, ["D"]);
		});

		suite("DF-2", () => {
			FaMaUtils.testCheckResult("./test/models/fama/DF-2.gfm.json", Check.DEADFEATURES, ["E"]);
		});

		suite("DF-3", () => {
			FaMaUtils.testCheckResult("./test/models/fama/DF-3.gfm.json", Check.DEADFEATURES, ["D"]);
		});

		suite("DF-4", () => {
			FaMaUtils.testCheckResult("./test/models/fama/DF-4.gfm.json", Check.DEADFEATURES, ["C"]);
		});

		suite("DF-5", () => {
			FaMaUtils.testCheckResult("./test/models/fama/DF-5.gfm.json", Check.DEADFEATURES, ["A", "B", "C"]);
		});

		suite("DF-6", () => {
			FaMaUtils.testCheckResult("./test/models/fama/DF-6.gfm.json", Check.DEADFEATURES, ["B"]);
		});

		suite("DF-7", () => {
			FaMaUtils.testCheckResult("./test/models/fama/DF-7.gfm.json", Check.DEADFEATURES, ["A", "B"]);
		});

		suite("DF-8", () => {
			FaMaUtils.testCheckResult("./test/models/fama/DF-8.gfm.json", Check.DEADFEATURES, ["B"]);
		});

		suite("DF-9", () => {
			FaMaUtils.testCheckResult("./test/models/fama/DF-9.gfm.json", Check.DEADFEATURES, ["E"]);
		});
	});
});
