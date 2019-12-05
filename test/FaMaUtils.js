const assert = require("assert");
const BigNumber = require("bignumber.js");
const fs = require("fs");

const glencoe = require("glencoe-lib");

let Utils = require("./Utils");

exports.testCheckResult = function (gfmFile, checkId, expected) {
	let importer = new glencoe.GFMImporter();

	importer.once(glencoe.Importer.COMPLETE, () => {
		let featureModel = importer.getModels().values().next().value;

		for (let solverId of Utils.SOLVERS) {
			test(`Request to ${solverId} should return expected result for check ${checkId}`, done => {
				SolverFarm.executeCheck(solverId, checkId, featureModel.getId(), featureModel.getFormulae()).then(data => {
					assert.deepStrictEqual(data.result, expected);
					done();
				}).catch(data => {
					done(Utils.createExpectedResolvedError(data));
				});
			});
		}
	});

	importer.import(fs.readFileSync(gfmFile));
};

exports.testMetricValue = function (gfmFile, checkId, metric, expected, featureId = null) {
	const EPSILON = 0.01;

	let importer = new glencoe.GFMImporter();

	importer.once(glencoe.Importer.COMPLETE, () => {
		let featureModel = importer.getModels().values().next().value;

		for (let solverId of Utils.SOLVERS) {
			test(`Metric ${metric.getName()} should return expected value`, done => {
				SolverFarm.executeCheck(solverId, checkId, featureModel.getId(), featureModel.getFormulae()).then(data => {
					metric.setModel(featureModel);
					if (featureId) {
						metric.setFeature(featureModel.getFeature(featureId));
					}

					switch (checkId) {
						case Check.CONSISTENCY:
							featureModel.setIsConsistent(data.result);
							break;
						case Check.COMMONFEATURES:
							featureModel.setCommonFeatures(data.result);
							break;
						case Check.UNIQUEFEATURES:
							featureModel.setUniqueFeatures(data.result);
							break;
						case Check.DEADFEATURES:
							featureModel.setDeadFeatures(data.result);
							break;
						case Check.COMMONALITIES:
							featureModel.setCommonalities(data.result);
							break;
						case Check.CONJECTURES:
							featureModel.getConjectures().forEach(conjecture => {
								conjecture.setStatus(data.result.includes(conjecture.getId()));
							});
							break;
						case Check.POSSIBLECONFIGURATIONS:
							featureModel.setPossibleConfigurations(new BigNumber(data.result));
							break;
						case Check.ATOMICSETS:
							featureModel.setAtomicSets(data.result);
							break;
					}

					if (metric instanceof glencoe.Variability) {
						let delta = metric.getValue().minus(expected).abs();
						assert.ok(delta.isLessThanOrEqualTo(EPSILON), delta);
						done();
					}
					else if (metric instanceof glencoe.Commonality) {
						let delta = Math.abs(metric.getValue() - expected);
						assert.ok(delta <= EPSILON, delta);
						done();
					}
					else {
						throw new Error("Unsupported metric");
					}
				}).catch(data => {
					done(Utils.createExpectedResolvedError(data));
				});
			});
		}
	});

	importer.import(fs.readFileSync(gfmFile));
};
