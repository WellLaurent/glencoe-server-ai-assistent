const assert = require("assert");
const bigInt = require("big-integer");
const fs = require("fs");

const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const Feature = glencoe.Feature;
const FeatureModel = glencoe.FeatureModel;
const FeatureType = glencoe.FeatureType;
const uuid = glencoe.Common.generateUUID;

const SolverFarm = require("../src/solver/SolverFarm");

const TIMEOUT = 4 * 60 * 1000;

describe("SolverFarm (this could take a while...)", function () {
	SolverFarm.setTimeout(TIMEOUT);
	this.timeout(TIMEOUT * 1.1);

	describe("convertToDIMACS()", () => {
		it("should convert a simple model", (done) => {
			let featureModel = buildModel(3, 0, FeatureType.FEATURE);
			SolverFarm.convertToDIMACS(featureModel.getId(), featureModel.getFormulae()).then(data => {
				assert.ok(typeof data.result !== "undefined");
				done();
			}).catch(() => {
				done(createExpectedResolvedError());
			});
		});

		it("should convert a complex GENOR feature (with renaming)", (done) => {
			let featureModel = buildModel(5, 5, FeatureType.GENOR, 2, 4);
			SolverFarm.convertToDIMACS(featureModel.getId(), featureModel.getFormulae()).then(data => {
				assert.ok(typeof data.result !== "undefined");
				done();
			}).catch(() => {
				done(createExpectedResolvedError());
			});
		});
	});

	describe("executeCheck()", () => {
		describe("Invalid request parameters", () => {
			let featureModel = buildModel(3, 0, FeatureType.FEATURE);

			it("should reject request on unknown solver", (done) => {
				SolverFarm.executeCheck("UNKNOWN_SOLVER", Check.CONSISTENCY, featureModel.getId(), featureModel.getFormulae()).then(() => {
					done(createExpectedRejectedError());
				}).catch(data => {
					assert.ok(data.message);
					done();
				});
			});

			it("should reject request on unknown check", (done) => {
				SolverFarm.executeCheck("CLASP", "UNKNOWN_CHECK", featureModel.getId(), featureModel.getFormulae()).then(() => {
					done(createExpectedRejectedError());
				}).catch(data => {
					assert.ok(data.message);
					done();
				});
			});
		});

		describe("Complex GENOR feature", () => {
			let featureModel = buildModel(5, 5, FeatureType.GENOR, 2, 4);

			it("should reject request after timeout", (done) => {
				SolverFarm.executeCheck("CLASP", Check.POSSIBLECONFIGURATIONS, featureModel.getId(), featureModel.getFormulae()).then(() => {
					done(createExpectedRejectedError());
				}).catch(data => {
					assert.ok(data.message);
					done();
				});
			});
		});

		describe("Simple root feature with no optional child", () => {
			testModel(buildModel(3, 0, FeatureType.FEATURE), true, [0, 1, 2, 3], [], 1);
		});

		describe("Simple root feature with 1 optional child", () => {
			testModel(buildModel(3, 1, FeatureType.FEATURE), true, [0, 2, 3], [], 2);
		});

		describe("Simple root feature with 2 optional children", () => {
			testModel(buildModel(3, 2, FeatureType.FEATURE), true, [0, 3], [], 4);
		});

		describe("Simple root feature with 3 optional children", () => {
			testModel(buildModel(3, 3, FeatureType.FEATURE), true, [0], [], 8);
		});

		describe("XOR root feature with no optional child", () => {
			testModel(buildModel(3, 0, FeatureType.XOR), false);
		});

		describe("XOR root feature with 1 optional child", () => {
			testModel(buildModel(3, 1, FeatureType.XOR), false);
		});

		describe("XOR root feature with 2 optional children", () => {
			testModel(buildModel(3, 2, FeatureType.XOR), true, [0, 3], [1, 2], 1);
		});

		describe("XOR root feature with 3 optional children", () => {
			testModel(buildModel(3, 3, FeatureType.XOR), true, [0], [], 3);
		});

		describe("OR root feature with no optional child", () => {
			testModel(buildModel(3, 0, FeatureType.OR), true, [0, 1, 2, 3], [], 1);
		});

		describe("OR root feature with 1 optional child", () => {
			testModel(buildModel(3, 1, FeatureType.OR), true, [0, 2, 3], [], 2);
		});

		describe("OR root feature with 2 optional children", () => {
			testModel(buildModel(3, 2, FeatureType.OR), true, [0, 3], [], 4);
		});

		describe("OR root feature with 3 optional children", () => {
			testModel(buildModel(3, 3, FeatureType.OR), true, [0], [], 7);
		});

		describe("GENOR root feature with cardinalities 1-1 and 3 optional children", () => {	// = XOR
			testModel(buildModel(3, 3, FeatureType.GENOR, 1, 1), true, [0], [], 3);
		});

		describe("GENOR root feature with cardinalities 2-2 and 3 optional children", () => {
			testModel(buildModel(3, 3, FeatureType.GENOR, 2, 2), true, [0], [], 3);
		});

		describe("GENOR root feature with cardinalities 3-3 and 3 optional children", () => {
			testModel(buildModel(3, 3, FeatureType.GENOR, 3, 3), true, [0, 1, 2, 3], [], 1);
		});

		describe("GENOR root feature with cardinalities 1-2 and 3 optional children", () => {
			testModel(buildModel(3, 3, FeatureType.GENOR, 1, 2), true, [0], [], 6);
		});

		describe("GENOR root feature with cardinalities 2-3 and 3 optional children", () => {
			testModel(buildModel(3, 3, FeatureType.GENOR, 2, 3), true, [0], [], 4);
		});

		describe("GENOR root feature with cardinalities 1-3 and 3 optional children", () => {	// = OR
			testModel(buildModel(3, 3, FeatureType.GENOR, 1, 3), true, [0], [], 7);
		});

		describe("GENOR root feature with cardinalities 1-1 and 2 optional children", () => {	// = XOR
			testModel(buildModel(3, 2, FeatureType.GENOR, 1, 1), true, [0, 3], [1, 2], 1);
		});

		describe("GENOR root feature with cardinalities 2-2 and 2 optional children", () => {
			testModel(buildModel(3, 2, FeatureType.GENOR, 2, 2), true, [0, 3], [], 2);
		});

		describe("GENOR root feature with cardinalities 3-3 and 2 optional children", () => {
			testModel(buildModel(3, 2, FeatureType.GENOR, 3, 3), true, [0, 1, 2, 3], [], 1);
		});

		describe("GENOR root feature with cardinalities 1-2 and 2 optional children", () => {
			testModel(buildModel(3, 2, FeatureType.GENOR, 1, 2), true, [0, 3], [], 3);
		});

		describe("GENOR root feature with cardinalities 2-3 and 2 optional children", () => {
			testModel(buildModel(3, 2, FeatureType.GENOR, 2, 3), true, [0, 3], [], 3);
		});

		describe("GENOR root feature with cardinalities 1-3 and 2 optional children", () => {	// = OR
			testModel(buildModel(3, 2, FeatureType.GENOR, 1, 3), true, [0, 3], [], 4);
		});

		describe("GENOR root feature with cardinalities 1-1 and 1 optional child", () => {	// = XOR
			testModel(buildModel(3, 1, FeatureType.GENOR, 1, 1), false);
		});

		describe("GENOR root feature with cardinalities 2-2 and 1 optional child", () => {
			testModel(buildModel(3, 1, FeatureType.GENOR, 2, 2), true, [0, 2, 3], [1], 1);
		});

		describe("GENOR root feature with cardinalities 3-3 and 1 optional child", () => {
			testModel(buildModel(3, 1, FeatureType.GENOR, 3, 3), true, [0, 1, 2, 3], [], 1);
		});

		describe("GENOR root feature with cardinalities 1-2 and 1 optional child", () => {
			//testModel(buildSimpleModel(3, 1, FeatureType.GENOR, 1, 2), true, [0, 2, 3], [1], 1);	// TODO: check expected consistency
		});

		describe("GENOR root feature with cardinalities 2-3 and 1 optional child", () => {
			testModel(buildModel(3, 1, FeatureType.GENOR, 2, 3), true, [0, 2, 3], [], 2);
		});

		describe("GENOR root feature with cardinalities 1-3 and 1 optional child", () => {	// = OR
			//testModel(buildSimpleModel(3, 1, FeatureType.GENOR, 1, 3), true, [0, 2, 3], [], 2);	// TODO: check expected consistency
		});

		describe("GENOR root feature with cardinalities 1-1 and no optional child", () => {	// = XOR
			testModel(buildModel(3, 0, FeatureType.GENOR, 1, 1), false);
		});

		describe("GENOR root feature with cardinalities 2-2 and no optional child", () => {
			testModel(buildModel(3, 0, FeatureType.GENOR, 2, 2), false);
		});

		describe("GENOR root feature with cardinalities 3-3 and no optional child", () => {
			testModel(buildModel(3, 0, FeatureType.GENOR, 3, 3), true, [0, 1, 2, 3], [], 1);
		});

		describe("GENOR root feature with cardinalities 1-2 and no optional child", () => {
			testModel(buildModel(3, 0, FeatureType.GENOR, 1, 2), false);
		});

		describe("GENOR root feature with cardinalities 2-3 and no optional child", () => {
			//testModel(buildSimpleModel(3, 0, FeatureType.GENOR, 2, 3), true, [0, 1, 2, 3], [], 1);	// TODO: check expected consistency
		});

		describe("GENOR root feature with cardinalities 1-3 and no optional child", () => {	// = OR
			//testModel(buildSimpleModel(3, 0, FeatureType.GENOR, 1, 3), true, [0, 1, 2, 3], [], 1);	// TODO: check expected consistency
		});

		describe("Feature model from Bachelor thesis by Anna Schmitt", () => {
			importAndTestModel("./test/models/BachelorThesisAnnaSchmitt.gfm.json", true, ["A", "B"], ["C1"], 4);
		});

		describe("Demo feature model 'Truck'", () => {
			importAndTestModel("./test/models/Truck.gfm.json", true, ["a3833ade-712e-4c95-9c5f-0df95e246d88", "53576684-1ede-475a-9619-30793c28c92d", "2a05f21d-98bc-47e8-815b-355c112acf03", "ff16afd2-8a27-4ba8-9af4-4ba99f57a8c8", "efd0a5b8-49dc-4257-96b3-c5a7799b0ea0", "f4fe95da-139d-4858-a373-e755102dfe3a", "c89b064d-74a1-43d7-aa99-b9937b7b2572", "d722464b-95c7-4fa4-9948-3353a0060b96"], ["2beds"], 361);
		});

		function importAndTestModel(featureModelFile, consistency, commonFeatures = null, deadFeatures = null, possibleConfigurations = null) {
			let importer = new glencoe.GFMImporter();

			importer.on(glencoe.Importer.COMPLETE, () => {
				let featureModel = importer.getModels().values().next().value;

				testModel(featureModel, consistency, commonFeatures, deadFeatures, possibleConfigurations);
			});

			importer.import(fs.readFileSync(featureModelFile));
		}

		function testModel(featureModel, consistency, commonFeatures = null, deadFeatures = null, possibleConfigurations = null) {
			assertCheckResultsOfAllSolvers(featureModel, consistency, commonFeatures, deadFeatures, possibleConfigurations);
		}

		function assertCheckResultsOfAllSolvers(featureModel, consistency, commonFeatures = null, deadFeatures = null, possibleConfigurations = null) {
			for (let solverId in SolverFarm.getList().solvers) {
				assertCheckResults(solverId, featureModel, consistency, commonFeatures, deadFeatures, possibleConfigurations);
			}
		}

		function assertCheckResults(solverId, featureModel, consistency, commonFeatures = null, deadFeatures = null, possibleConfigurations = null) {
			it(`Request to ${solverId} should return correct consistency`, (done) => {
				SolverFarm.executeCheck(solverId, Check.CONSISTENCY, featureModel.getId(), featureModel.getFormulae()).then(data => {
					assert.strictEqual(data.result, consistency);
					done();
				}).catch(() => {
					done(createExpectedResolvedError());
				});
			});

			if (consistency) {
				it(`Request to ${solverId} should return correct common feature set`, (done) => {
					SolverFarm.executeCheck(solverId, Check.COMMONFEATURES, featureModel.getId(), featureModel.getFormulae()).then(data => {
						assert.deepStrictEqual(new Set(data.result), new Set(commonFeatures.map(id => id.toString())));
						done();
					}).catch(() => {
						done(createExpectedResolvedError());
					});
				});
			}

			if (consistency) {
				it(`Request to ${solverId} should return correct dead feature set`, (done) => {
					SolverFarm.executeCheck(solverId, Check.DEADFEATURES, featureModel.getId(), featureModel.getFormulae()).then(data => {
						assert.deepStrictEqual(new Set(data.result), new Set(deadFeatures.map(id => id.toString())));
						done();
					}).catch(() => {
						done(createExpectedResolvedError());
					});
				});
			}

			it(`Request to ${solverId} should return correct number of possible configurations`, (done) => {
				SolverFarm.executeCheck(solverId, Check.POSSIBLECONFIGURATIONS, featureModel.getId(), featureModel.getFormulae()).then(data => {
					assert.strictEqual(bigInt(data.result.toString()).toString(), consistency ? possibleConfigurations.toString() : "0");
					done();
				}).catch(() => {
					done(createExpectedResolvedError());
				});
			});
		}
	});

	function buildModel(numberOfChildren, numberOfOptionalChildren, rootFeatureType, genorMin = null, genorMax = null) {
		let rootFeature = new Feature("0", "0", false, rootFeatureType, genorMin, genorMax);

		for (let featureId = 1; featureId <= numberOfChildren; featureId++) {
			let feature = new Feature(featureId.toString(), featureId.toString(), featureId <= numberOfOptionalChildren, FeatureType.FEATURE);
			rootFeature.addChild(feature);
		}

		return new FeatureModel(uuid(), uuid(), rootFeature);
	}

	function createExpectedResolvedError() {
		return new Error("Expected resolved promise.");
	}

	function createExpectedRejectedError() {
		return new Error("Expected rejected promise.");
	}
});
