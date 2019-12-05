const assert = require("assert");
const BigNumber = require("bignumber.js");
const fs = require("fs");

const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const Conjecture = glencoe.Conjecture;
const Feature = glencoe.Feature;
const FeatureModel = glencoe.FeatureModel;
const FeatureTerm = glencoe.FeatureTerm;
const FeatureType = glencoe.FeatureType;
const generateUniqueID = glencoe.Common.generateUniqueID;

const SolverFarm = require("../src/solver/SolverFarm");

const solvers = ["CLASP"];//, "MICROSAT", "MINIC2D", "MINISAT", "PICOSAT", "SPASS", "SPUR"];	// TODO

exports.buildModel = function (numberOfChildren, numberOfOptionalChildren, rootFeatureType, genorMin = null, genorMax = null) {
	let rootFeature = new Feature("0", "0", false, rootFeatureType);

	for (let featureId = 1; featureId <= numberOfChildren; featureId++) {
		let feature = new Feature(featureId.toString(), featureId.toString(), featureId <= numberOfOptionalChildren, FeatureType.FEATURE);
		rootFeature.addChild(feature);
	}

	if (rootFeatureType === FeatureType.GENOR) {
		rootFeature.setCardinalities(genorMin, genorMax);
	}

	return new FeatureModel(generateUniqueID(), generateUniqueID(), rootFeature);
};

exports.importAndTestModel = function (gfmFile, consistency, confirmedConjectures = null, commonFeatures = null, uniqueFeatures = null, deadFeatures = null, possibleConfigurations = null) {
	let importer = new glencoe.GFMImporter();

	importer.once(glencoe.Importer.COMPLETE, () => {
		let featureModel = importer.getModels().values().next().value;
		exports.testModel(featureModel, consistency, confirmedConjectures, commonFeatures, uniqueFeatures, deadFeatures, possibleConfigurations);
	});

	importer.import(fs.readFileSync(gfmFile));
};

exports.testModel = function (featureModel, consistency, confirmedConjectures = null, commonFeatures = null, uniqueFeatures = null, deadFeatures = null, possibleConfigurations = null) {
	// add always-confirmed conjecture
	let conjectures = null;
	if (confirmedConjectures) {
		conjectures = [...confirmedConjectures];
	}

	if (consistency) {
		let conjectureId = generateUniqueID();
		featureModel.addConjecture(new Conjecture(conjectureId, new FeatureTerm(featureModel.getRoot())));
		(conjectures || []).push(conjectureId);
	}

	for (let solverId of solvers) {
		exports.assertCheckResults(solverId, featureModel, consistency, conjectures, commonFeatures, uniqueFeatures, deadFeatures, possibleConfigurations);
	}
};

exports.assertCheckResults = function (solverId, featureModel, consistency, confirmedConjectures = null, commonFeatures = null, uniqueFeatures = null, deadFeatures = null, possibleConfigurations = null) {
	test(`Request to ${solverId} should return correct consistency`, done => {
		SolverFarm.executeCheck(solverId, Check.CONSISTENCY, featureModel.getId(), featureModel.getFormulae()).then(data => {
			assert.deepStrictEqual(data.result, consistency);
			done();
		}).catch(data => {
			done(exports.createExpectedResolvedError(data));
		});
	});

	if (consistency && confirmedConjectures) {
		test(`Request to ${solverId} should return correct confirmed conjecture set`, done => {
			SolverFarm.executeCheck(solverId, Check.CONJECTURES, featureModel.getId(), featureModel.getFormulae()).then(data => {
				assert.deepStrictEqual(new Set(data.result), new Set(confirmedConjectures));
				done();
			}).catch(data => {
				done(exports.createExpectedResolvedError(data));
			});
		});
	}

	if (consistency && commonFeatures) {
		test(`Request to ${solverId} should return correct common feature set`, done => {
			SolverFarm.executeCheck(solverId, Check.COMMONFEATURES, featureModel.getId(), featureModel.getFormulae()).then(data => {
				assert.deepStrictEqual(new Set(data.result), new Set(commonFeatures.map(id => id.toString())));
				done();
			}).catch(data => {
				done(exports.createExpectedResolvedError(data));
			});
		});

		test(`Request to ${solverId} should return an atomic set containing the common features`, done => {
			SolverFarm.executeCheck(solverId, Check.ATOMICSETS, featureModel.getId(), featureModel.getFormulae()).then(data => {
				assert.ok(commonFeatures.length < 2 || data.result.some(atomicSet => {
					return setsAreEqual(new Set(atomicSet), new Set(commonFeatures.map(id => id.toString())));
				}));
				done();
			}).catch(data => {
				done(exports.createExpectedResolvedError(data));
			});
		});
	}

	if (!featureModel.containsGENORGroup() && consistency && uniqueFeatures) {
		test(`Request to ${solverId} should return correct unique feature set`, done => {
			SolverFarm.executeCheck(solverId, Check.UNIQUEFEATURES, featureModel.getId(), featureModel.getFormulae()).then(data => {
				assert.deepStrictEqual(new Set(data.result), new Set(uniqueFeatures.map(id => id.toString())));
				done();
			}).catch(data => {
				done(exports.createExpectedResolvedError(data));
			});
		});
	}

	if (consistency && deadFeatures) {
		test(`Request to ${solverId} should return correct dead feature set`, done => {
			SolverFarm.executeCheck(solverId, Check.DEADFEATURES, featureModel.getId(), featureModel.getFormulae()).then(data => {
				assert.deepStrictEqual(new Set(data.result), new Set(deadFeatures.map(id => id.toString())));
				done();
			}).catch(data => {
				done(exports.createExpectedResolvedError(data));
			});
		});
	}

	if (!featureModel.containsGENORGroup() && possibleConfigurations) {
		test(`Request to ${solverId} should return correct number of possible configurations`, done => {
			SolverFarm.executeCheck(solverId, Check.POSSIBLECONFIGURATIONS, featureModel.getId(), featureModel.getFormulae()).then(data => {
				assert.deepStrictEqual(new BigNumber(data.result.toString()).toString(), consistency ? possibleConfigurations.toString() : "0");
				done();
			}).catch(data => {
				done(exports.createExpectedResolvedError(data));
			});
		});
	}
};

// TODO: needed?
function setsAreEqual(set1, set2) {
	if (set1 !== set2) {
		if (!set1 || !set2) {
			return false;
		}

		for (let element of set1) {
			if (!set2.has(element)) {
				return false;
			}
		}

		for (let element of set2) {
			if (!set1.has(element)) {
				return false;
			}
		}
	}

	return true;
}

exports.runFamaTests = function (gfmFile, checkId, expected, metricTest = null) {
	const EPSILON = 0.01;

	let importer = new glencoe.GFMImporter();

	importer.once(glencoe.Importer.COMPLETE, () => {
		let featureModel = importer.getModels().values().next().value;

		for (let solverId of solvers) {
			test(metricTest && metricTest.metric ? `Metric ${metricTest.metric.getName()} should return expected value` : `Request to ${solverId} should return expected result for check ${checkId}`, done => {
				SolverFarm.executeCheck(solverId, checkId, featureModel.getId(), featureModel.getFormulae()).then(data => {
					if (expected !== null) {
						assert.deepStrictEqual(data.result, expected);
						done();
					}
					else if (metricTest && metricTest.metric && typeof metricTest.expected !== "undefined") {
						metricTest.metric.setModel(featureModel);
						if (metricTest.featureId) {
							metricTest.metric.setFeature(featureModel.getFeature(metricTest.featureId));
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

						if (metricTest.metric instanceof glencoe.Variability) {
							let delta = metricTest.metric.getValue().minus(metricTest.expected).abs();
							assert.ok(delta.isLessThanOrEqualTo(EPSILON), delta);
							done();
						}
						else if (metricTest.metric instanceof glencoe.Commonality) {
							let delta = Math.abs(metricTest.metric.getValue() - metricTest.expected);
							assert.ok(delta <= EPSILON, delta);
							done();
						}
						else {
							throw new Error("Unsupported metric");
						}
					}
					else {
						throw new Error("Invalid argument 'metricTest'");
					}
				}).catch(data => {
					done(exports.createExpectedResolvedError(data));
				});
			});
		}
	});

	importer.import(fs.readFileSync(gfmFile));
};

exports.createExpectedResolvedError = function (data) {
	return new Error(`Expected resolved promise, but promise rejected: ${data.message}`);
};

exports.createExpectedRejectedError = function (data) {
	return new Error(`Expected rejected promise, but promise solved: ${data.result}`);
};
