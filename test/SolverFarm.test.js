const assert = require("assert");

const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const Feature = glencoe.Feature;
const FeatureModel = glencoe.FeatureModel;
const FeatureType = glencoe.FeatureType;
const uuid = glencoe.Common.generateUUID;

const SolverFarm = require("../src/solver/SolverFarm");
SolverFarm.setTimeout(500);

describe("Simple root feature with no optional child", () => {
	assertCheckResultsOfAllSolvers(buildSimpleModel(3, 0, FeatureType.FEATURE), true, [0, 1, 2, 3], [], 1);
});

function buildSimpleModel(numberOfChildren, numberOfOptionalChildren, rootFeatureType, genorMin = null, genorMax = null) {
	let rootFeature = new Feature("0", "0", false, rootFeatureType, genorMin, genorMax);

	for (let featureId = 1; featureId <= numberOfChildren; featureId++) {
		let feature = new Feature(featureId.toString(), featureId.toString(), featureId <= numberOfOptionalChildren, FeatureType.FEATURE);
		rootFeature.addChild(feature);
	}

	return new FeatureModel(uuid(), uuid(), rootFeature);
}

function assertCheckResultsOfAllSolvers(featureModel, consistency, commonFeatures, deadFeatures, possibleConfigurations) {
	for (let solverId in SolverFarm.getList().solvers) {
		assertCheckResults(solverId, featureModel, consistency, commonFeatures, deadFeatures, possibleConfigurations);
	}
}

function assertCheckResults(solverId, featureModel, consistency, commonFeatures, deadFeatures, possibleConfigurations) {
	let supportedChecks = SolverFarm.getList().solvers[solverId].checks;

	if (supportedChecks.includes(Check.CONSISTENCY)) {
		it(`${solverId} should return correct consistency`, () => {
			return SolverFarm.executeCheck(solverId, Check.CONSISTENCY, featureModel.getId(), featureModel.getFormulae()).then(data => {
				assert.strictEqual(data.result, consistency);
			});
		});
	}

	if (supportedChecks.includes(Check.COMMONFEATURES)) {
		it(`${solverId} should return correct common feature set`, () => {
			return SolverFarm.executeCheck(solverId, Check.COMMONFEATURES, featureModel.getId(), featureModel.getFormulae()).then(data => {
				assert.deepStrictEqual(new Set(data.result), new Set(commonFeatures.map(index => index.toString())));
			});
		});
	}

	if (supportedChecks.includes(Check.DEADFEATURES)) {
		it(`${solverId} should return correct dead feature set`, () => {
			return SolverFarm.executeCheck(solverId, Check.DEADFEATURES, featureModel.getId(), featureModel.getFormulae()).then(data => {
				assert.deepStrictEqual(new Set(data.result), new Set(deadFeatures.map(index => index.toString())));
			});
		});
	}

	if (supportedChecks.includes(Check.POSSIBLECONFIGURATIONS)) {
		it(`${solverId} should return correct number of possible configurations`, () => {
			return SolverFarm.executeCheck(solverId, Check.POSSIBLECONFIGURATIONS, featureModel.getId(), featureModel.getFormulae()).then(data => {
				assert.strictEqual(data.result, possibleConfigurations);
			});
		});
	}
}
