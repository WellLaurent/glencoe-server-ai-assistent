const assert = require("assert");

const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FeatureType = glencoe.FeatureType;

const Utils = require("./Utils");
const SolverFarm = require("../src/solver/SolverFarm");

const License = require("../src/License");
License.disable();

suite("SolverFarm.executeCheck()", function () {
	this.timeout(SolverFarm.getTimeout() * 1.1);

	suite("Invalid request parameters", () => {
		let featureModel = Utils.buildModel(3, 0, FeatureType.FEATURE);

		test("should reject request on unknown solver", done => {
			SolverFarm.executeCheck("UNKNOWN_SOLVER", Check.CONSISTENCY, featureModel.getId(), featureModel.getFormulae()).then(data => {
				done(Utils.createExpectedRejectedError(data));
			}).catch(data => {
				assert.ok(data.message);
				done();
			});
		});

		test("should reject request on unknown check", done => {
			SolverFarm.executeCheck("CLASP", "UNKNOWN_CHECK", featureModel.getId(), featureModel.getFormulae()).then(data => {
				done(Utils.createExpectedRejectedError(data));
			}).catch(data => {
				assert.ok(data.message);
				done();
			});
		});
	});

	suite("Simple root feature with no optional child", () => {
		Utils.testModel(Utils.buildModel(3, 0, FeatureType.FEATURE), true, [0, 1, 2, 3], [0, 1, 2, 3], [], 1);
	});

	suite("Simple root feature with 1 optional child", () => {
		Utils.testModel(Utils.buildModel(3, 1, FeatureType.FEATURE), true, [0, 2, 3], [1], [], 2);
	});

	suite("Simple root feature with 2 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 2, FeatureType.FEATURE), true, [0, 3], [], [], 4);
	});

	suite("Simple root feature with 3 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 3, FeatureType.FEATURE), true, [0], [], [], 8);
	});

	suite("XOR root feature with no optional child", () => {
		Utils.testModel(Utils.buildModel(3, 0, FeatureType.XOR), false);
	});

	suite("XOR root feature with 1 optional child", () => {
		Utils.testModel(Utils.buildModel(3, 1, FeatureType.XOR), false);
	});

	suite("XOR root feature with 2 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 2, FeatureType.XOR), true, [0, 3], [0, 3], [1, 2], 1);
	});

	suite("XOR root feature with 3 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 3, FeatureType.XOR), true, [0], [1, 2, 3], [], 3);
	});

	suite("OR root feature with no optional child", () => {
		Utils.testModel(Utils.buildModel(3, 0, FeatureType.OR), true, [0, 1, 2, 3], [0, 1, 2, 3], [], 1);
	});

	suite("OR root feature with 1 optional child", () => {
		Utils.testModel(Utils.buildModel(3, 1, FeatureType.OR), true, [0, 2, 3], [1], [], 2);
	});

	suite("OR root feature with 2 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 2, FeatureType.OR), true, [0, 3], [], [], 4);
	});

	suite("OR root feature with 3 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 3, FeatureType.OR), true, [0], [], [], 7);
	});

	suite("GENOR root feature with cardinalities 1-1 and 3 optional children", () => {	// = XOR
		Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 1, 1), true, [0], [1, 2, 3], [], 3);
	});

	suite("GENOR root feature with cardinalities 2-2 and 3 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 2, 2), true, [0], null, [], null);
	});

	suite("GENOR root feature with cardinalities 3-3 and 3 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 3, 3), true, [0, 1, 2, 3], null, [], null);
	});

	suite("GENOR root feature with cardinalities 1-2 and 3 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 1, 2), true, [0], null, [], null);
	});

	suite("GENOR root feature with cardinalities 2-3 and 3 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 2, 3), true, [0], null, [], null);
	});

	suite("GENOR root feature with cardinalities 1-3 and 3 optional children", () => {	// = OR
		Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 1, 3), true, [0], [], [], 7);
	});

	suite("GENOR root feature with cardinalities 1-1 and 2 optional children", () => {	// = XOR
		Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 1, 1), true, [0, 3], [0, 3], [1, 2], 1);
	});

	suite("GENOR root feature with cardinalities 2-2 and 2 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 2, 2), true, [0, 3], null, [], null);
	});

	suite("GENOR root feature with cardinalities 3-3 and 2 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 3, 3), true, [0, 1, 2, 3], null, [], null);
	});

	suite("GENOR root feature with cardinalities 1-2 and 2 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 1, 2), true, [0, 3], null, [], null);
	});

	suite("GENOR root feature with cardinalities 2-3 and 2 optional children", () => {
		Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 2, 3), true, [0, 3], null, [], null);
	});

	suite("GENOR root feature with cardinalities 1-3 and 2 optional children", () => {	// = OR
		Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 1, 3), true, [0, 3], [], [], 4);
	});

	suite("GENOR root feature with cardinalities 1-1 and 1 optional child", () => {	// = XOR
		Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 1, 1), false);
	});

	suite("GENOR root feature with cardinalities 2-2 and 1 optional child", () => {
		Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 2, 2), true, [0, 2, 3], null, [1], null);
	});

	suite("GENOR root feature with cardinalities 3-3 and 1 optional child", () => {
		Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 3, 3), true, [0, 1, 2, 3], null, [], null);
	});

	suite("GENOR root feature with cardinalities 1-2 and 1 optional child", () => {
		Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 1, 2), true, [0, 2, 3], null, [1], null);
	});

	suite("GENOR root feature with cardinalities 2-3 and 1 optional child", () => {
		Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 2, 3), true, [0, 2, 3], null, [], null);
	});

	suite("GENOR root feature with cardinalities 1-3 and 1 optional child", () => {	// = OR
		Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 1, 3), true, [0, 2, 3], [1], [], 2);
	});

	suite("GENOR root feature with cardinalities 1-1 and no optional child", () => {	// = XOR
		Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 1, 1), false);
	});

	suite("GENOR root feature with cardinalities 2-2 and no optional child", () => {
		Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 2, 2), false);
	});

	suite("GENOR root feature with cardinalities 3-3 and no optional child", () => {
		Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 3, 3), true, [0, 1, 2, 3], null, [], null);
	});

	suite("GENOR root feature with cardinalities 1-2 and no optional child", () => {
		Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 1, 2), false);
	});

	suite("GENOR root feature with cardinalities 2-3 and no optional child", () => {
		Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 2, 3), true, [0, 1, 2, 3], null, [], null);
	});

	suite("GENOR root feature with cardinalities 1-3 and no optional child", () => {	// = OR
		Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 1, 3), true, [0, 1, 2, 3], [0, 1, 2, 3], [], 1);
	});

	suite("GENOR root feature with cardinalities 2-4 and 4 optional children", () => {
		Utils.testModel(Utils.buildModel(5, 4, FeatureType.GENOR, 2, 4), true, [0, 5], null, [], null);
	});

	suite("GENOR root feature with cardinalities 2-4 and 3 optional children", () => {
		Utils.testModel(Utils.buildModel(5, 3, FeatureType.GENOR, 2, 4), true, [0, 4, 5], null, [], null);
	});

	suite("GENOR root feature with cardinalities 2-4 and 2 optional children", () => {
		Utils.testModel(Utils.buildModel(5, 2, FeatureType.GENOR, 2, 4), true, [0, 3, 4, 5], null, [], null);
	});

	suite("GENOR root feature with cardinalities 1-3 and 1 optional children", () => {
		Utils.testModel(Utils.buildModel(5, 1, FeatureType.GENOR, 1, 3), false);
	});

	suite("Feature model from Bachelor thesis by Anna Schmitt", () => {
		Utils.importAndTestModel("./test/models/BachelorThesisAnnaSchmitt.gfm.json", true, ["A", "B"], [], ["C1"], 4);
	});

	suite("Demo feature model 'Truck'", () => {
		Utils.importAndTestModel("./test/models/Truck.gfm.json", true, ["a3833ade-712e-4c95-9c5f-0df95e246d88", "53576684-1ede-475a-9619-30793c28c92d", "2a05f21d-98bc-47e8-815b-355c112acf03", "ff16afd2-8a27-4ba8-9af4-4ba99f57a8c8", "efd0a5b8-49dc-4257-96b3-c5a7799b0ea0", "f4fe95da-139d-4858-a373-e755102dfe3a", "c89b064d-74a1-43d7-aa99-b9937b7b2572", "d722464b-95c7-4fa4-9948-3353a0060b96"], [], ["2beds"], 360);
	});

	suite("Complex GENOR root feature", () => {
		let featureModel = Utils.buildModel(5, 5, FeatureType.GENOR, 2, 4);

		test("should reject request after timeout", done => {
			SolverFarm.executeCheck("CLASP", Check.POSSIBLECONFIGURATIONS, featureModel.getId(), featureModel.getFormulae()).then(data => {
				done(Utils.createExpectedRejectedError(data));
			}).catch(data => {
				assert.ok(data.message);
				done();
			});
		});
	});
});
