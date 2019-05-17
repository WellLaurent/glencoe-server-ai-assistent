const assert = require("assert");

const FeatureType = require("glencoe-lib").FeatureType;

const Utils = require("./Utils");
const SolverFarm = require("../src/solver/SolverFarm");

const License = require("../src/License");
License.disable();

suite("SolverFarm.convertToDIMACS()", function () {
	this.timeout(SolverFarm.getTimeout() * 1.1);

	test("should convert a simple model", done => {
		let featureModel = Utils.buildModel(3, 0, FeatureType.FEATURE);
		SolverFarm.convertToDIMACS(featureModel.getId(), featureModel.getFormulae()).then(data => {
			assert.ok(typeof data.result !== "undefined");
			done();
		}).catch(data => {
			done(Utils.createExpectedResolvedError(data));
		});
	});

	test("should convert a complex GENOR feature (with renaming)", done => {
		let featureModel = Utils.buildModel(5, 5, FeatureType.GENOR, 2, 4);
		SolverFarm.convertToDIMACS(featureModel.getId(), featureModel.getFormulae()).then(data => {
			assert.ok(typeof data.result !== "undefined");
			done();
		}).catch(data => {
			done(Utils.createExpectedResolvedError(data));
		});
	});
});
