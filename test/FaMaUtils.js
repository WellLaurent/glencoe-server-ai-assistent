const assert = require("assert");
const BigNumber = require("bignumber.js");
const fs = require("fs");

const glencoe = require("glencoe-lib");
const Check = glencoe.Check;

const SolverFarm = require("../src/solver/SolverFarm");
const Utils = require("./Utils");

exports.testCheck = function (gfmFile, checkId, expected) {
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

exports.testProduct = function (gfmFile, selectedFeatures, expected) {
	// TODO
};

exports.testMetric = function (gfmFile, metric, ...args) {
	const EPSILON = 0.01;

	if (args.length === 0) {
		done(Utils.createExpectedResolvedError(new Error("Missing argument")));
	}
	else if (args.length > 2) {
		done(Utils.createExpectedResolvedError(new Error("Too many arguments")));
	}

	let featureId = args.length === 2 ? args[0] : null;
	let expected = args[args.length - 1];

	let checkId = null;
	if (metric instanceof glencoe.Variability) {
		checkId = Check.POSSIBLECONFIGURATIONS;
	}
	else if (metric instanceof glencoe.Commonality) {
		checkId = Check.COMMONALITIES;
	}
	else {
		done(Utils.createExpectedResolvedError(new Error("Unsupported metric")));
	}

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
				}).catch(data => {
					done(Utils.createExpectedResolvedError(data));
				});
			});
		}
	});

	importer.import(fs.readFileSync(gfmFile));
};
