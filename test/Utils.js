const assert = require("assert");
const bigInt = require("big-integer");
const fs = require("fs");

const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const Feature = glencoe.Feature;
const FeatureModel = glencoe.FeatureModel;
const FeatureType = glencoe.FeatureType;
const generateUniqueID = glencoe.Common.generateUniqueID;

const SolverFarm = require("../src/solver/SolverFarm");

exports.buildModel = function (numberOfChildren, numberOfOptionalChildren, rootFeatureType, genorMin = null, genorMax = null) {
	let rootFeature = new Feature("0", "0", false, rootFeatureType);

	for (let featureId = 1; featureId <= numberOfChildren; featureId++) {
		let feature = new Feature(featureId.toString(), featureId.toString(), featureId <= numberOfOptionalChildren, FeatureType.FEATURE);
		rootFeature.addChild(feature);
	}

	if (rootFeatureType === FeatureType.GENOR) {
		rootFeature.setMinimal(genorMin);
		rootFeature.setMaximal(genorMax);
	}

	return new FeatureModel(generateUniqueID(), generateUniqueID(), rootFeature);
};

exports.importAndTestModel = function (featureModelFile, consistency, commonFeatures = null, deadFeatures = null, possibleConfigurations = null) {
	let importer = new glencoe.GFMImporter();

	importer.on(glencoe.Importer.COMPLETE, () => {
		let featureModel = importer.getModels().values().next().value;

		exports.testModel(featureModel, consistency, commonFeatures, deadFeatures, possibleConfigurations);
	});

	importer.import(fs.readFileSync(featureModelFile));
};

exports.testModel = function (featureModel, consistency, commonFeatures = null, deadFeatures = null, possibleConfigurations = null) {
	exports.assertCheckResultsOfAllSolvers(featureModel, consistency, commonFeatures, deadFeatures, possibleConfigurations);
};

exports.assertCheckResultsOfAllSolvers = function (featureModel, consistency, commonFeatures = null, deadFeatures = null, possibleConfigurations = null) {
	for (let solverId of ["CLASP", "MICROSAT", "MINIC2D", "MINISAT", "PICOSAT", "SPASS"]) {
		exports.assertCheckResults(solverId, featureModel, consistency, commonFeatures, deadFeatures, possibleConfigurations);
	}
};

exports.assertCheckResults = function (solverId, featureModel, consistency, commonFeatures = null, deadFeatures = null, possibleConfigurations = null) {
	it(`Request to ${solverId} should return correct consistency`, done => {
		SolverFarm.executeCheck(solverId, Check.CONSISTENCY, featureModel.getId(), featureModel.getFormulae()).then(data => {
			assert.strictEqual(data.result, consistency);
			done();
		}).catch(data => {
			done(exports.createExpectedResolvedError(data));
		});
	});

	if (consistency) {
		it(`Request to ${solverId} should return correct common feature set`, done => {
			SolverFarm.executeCheck(solverId, Check.COMMONFEATURES, featureModel.getId(), featureModel.getFormulae()).then(data => {
				assert.deepStrictEqual(new Set(data.result), new Set(commonFeatures.map(id => id.toString())));
				done();
			}).catch(data => {
				done(exports.createExpectedResolvedError(data));
			});
		});
	}

	if (consistency) {
		it(`Request to ${solverId} should return correct dead feature set`, done => {
			SolverFarm.executeCheck(solverId, Check.DEADFEATURES, featureModel.getId(), featureModel.getFormulae()).then(data => {
				assert.deepStrictEqual(new Set(data.result), new Set(deadFeatures.map(id => id.toString())));
				done();
			}).catch(data => {
				done(exports.createExpectedResolvedError(data));
			});
		});
	}

	if (!featureModel.containsGENORGroup()) {
		it(`Request to ${solverId} should return correct number of possible configurations`, done => {
			SolverFarm.executeCheck(solverId, Check.POSSIBLECONFIGURATIONS, featureModel.getId(), featureModel.getFormulae()).then(data => {
				assert.strictEqual(bigInt(data.result.toString()).toString(), consistency ? possibleConfigurations.toString() : "0");
				done();
			}).catch(data => {
				done(exports.createExpectedResolvedError(data));
			});
		});
	}
};

exports.createExpectedResolvedError = function (data) {
	return new Error(`Expected resolved promise, but promise rejected: ${data.message}`);
};

exports.createExpectedRejectedError = function (data) {
	return new Error(`Expected rejected promise, but promise solved: ${data.result}`);
};
