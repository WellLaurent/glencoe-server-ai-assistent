const assert = require("assert");

const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FeatureType = glencoe.FeatureType;

const Utils = require("./Utils");
const SolverFarm = require("../src/solver/SolverFarm");

const TIMEOUT = 5 * 60 * 1000;

describe("SolverFarm.executeCheck()", function () {
	SolverFarm.setTimeout(TIMEOUT);
	this.timeout(TIMEOUT * 1.1);

	describe("GENOR root feature with cardinalities 1-1 and 3 optional children", () => {	// = XOR
		Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 1, 1), true, [0], [], 3);
	});

	describe("GENOR root feature with cardinalities 2-2 and 3 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 2, 2), true, [0], [], 3);
	});

	describe("GENOR root feature with cardinalities 3-3 and 3 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 3, 3), true, [0, 1, 2, 3], [], 1);
	});

	describe("GENOR root feature with cardinalities 1-2 and 3 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 1, 2), true, [0], [], 6);
	});

	describe("GENOR root feature with cardinalities 2-3 and 3 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 2, 3), true, [0], [], 4);
	});

	describe("GENOR root feature with cardinalities 1-3 and 3 optional children", () => {	// = OR
		Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 1, 3), true, [0], [], 7);
	});

	describe("GENOR root feature with cardinalities 1-1 and 2 optional children", () => {	// = XOR
		Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 1, 1), true, [0, 3], [1, 2], 1);
	});

	describe("GENOR root feature with cardinalities 2-2 and 2 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 2, 2), true, [0, 3], [], 2);
	});

	describe("GENOR root feature with cardinalities 3-3 and 2 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 3, 3), true, [0, 1, 2, 3], [], 1);
	});

	describe("GENOR root feature with cardinalities 1-2 and 2 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 1, 2), true, [0, 3], [], 3);
	});

	describe("GENOR root feature with cardinalities 2-3 and 2 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 2, 3), true, [0, 3], [], 3);
	});

	describe("GENOR root feature with cardinalities 1-3 and 2 optional children", () => {	// = OR
		Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 1, 3), true, [0, 3], [], 4);
	});

	describe("GENOR root feature with cardinalities 1-1 and 1 optional child", () => {	// = XOR
		Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 1, 1), false);
	});

	describe("GENOR root feature with cardinalities 2-2 and 1 optional child", () => {
		Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 2, 2), true, [0, 2, 3], [1], 1);
	});

	describe("GENOR root feature with cardinalities 3-3 and 1 optional child", () => {
		Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 3, 3), true, [0, 1, 2, 3], [], 1);
	});

	describe("GENOR root feature with cardinalities 1-2 and 1 optional child", () => {
		Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 1, 2), true, [0, 2, 3], [1], 1);
	});

	describe("GENOR root feature with cardinalities 2-3 and 1 optional child", () => {
		Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 2, 3), true, [0, 2, 3], [], 2);
	});

	describe("GENOR root feature with cardinalities 1-3 and 1 optional child", () => {	// = OR
		Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 1, 3), true, [0, 2, 3], [], 2);
	});

	describe("GENOR root feature with cardinalities 1-1 and no optional child", () => {	// = XOR
		Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 1, 1), false);
	});

	describe("GENOR root feature with cardinalities 2-2 and no optional child", () => {
		Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 2, 2), false);
	});

	describe("GENOR root feature with cardinalities 3-3 and no optional child", () => {
		Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 3, 3), true, [0, 1, 2, 3], [], 1);
	});

	describe("GENOR root feature with cardinalities 1-2 and no optional child", () => {
		Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 1, 2), false);
	});

	describe("GENOR root feature with cardinalities 2-3 and no optional child", () => {
		Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 2, 3), true, [0, 1, 2, 3], [], 1);
	});

	describe("GENOR root feature with cardinalities 1-3 and no optional child", () => {	// = OR
		Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 1, 3), true, [0, 1, 2, 3], [], 1);
	});

	describe("Complex GENOR feature", () => {
		let featureModel = Utils.buildModel(5, 5, FeatureType.GENOR, 2, 4);

		it("should reject request after timeout", (done) => {
			SolverFarm.executeCheck("CLASP", Check.POSSIBLECONFIGURATIONS, featureModel.getId(), featureModel.getFormulae()).then(data => {
				done(Utils.createExpectedRejectedError(data));
			}).catch(data => {
				assert.ok(data.message);
				done();
			});
		});
	});
});
