const assert = require('assert');
const BigNumber = require('bignumber.js');
const fs = require('fs');

const glencoe = require('../src/lib/glencoe-lib');
const Analysis = glencoe.Analysis;
const AndTerm = glencoe.AndTerm;
const Conjecture = glencoe.Conjecture;
const Feature = glencoe.Feature;
const FeatureModel = glencoe.FeatureModel;
const FeatureTerm = glencoe.FeatureTerm;
const FeatureType = glencoe.FeatureType;
const NotTerm = glencoe.NotTerm;
const generateUniqueID = glencoe.Common.generateUniqueID;

const SolverFarm = require('../src/server/solver/SolverFarm');

const SOLVERS = ['CLASP', 'MICROSAT', 'MINIC2D', 'MINISAT', 'PICOSAT', 'SPASS', 'SPUR'];

exports.buildModel = function (numberOfChildren, numberOfOptionalChildren, rootFeatureType, genorMin = null, genorMax = null) {
  const rootFeature = new Feature('0', '0', false, rootFeatureType);

  for (let featureId = 1; featureId <= numberOfChildren; featureId++) {
    const feature = new Feature(featureId.toString(), featureId.toString(), featureId <= numberOfOptionalChildren, FeatureType.FEATURE);
    rootFeature.addChild(feature);
  }

  if (rootFeatureType === FeatureType.GENOR) {
    rootFeature.setCardinalities(genorMin, genorMax);
  }

  return new FeatureModel(generateUniqueID(), generateUniqueID(), rootFeature);
};

exports.importAndTestModel = function (gfmFile, consistency, confirmedConjectures = null, commonFeatures = null, uniqueFeatures = null, deadFeatures = null, possibleConfigurations = null) {
  const importer = new glencoe.GFMImporter();

  importer.once(glencoe.Importer.COMPLETE, () => {
    const featureModel = importer.getModels().values().next().value;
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
    const conjectureId = generateUniqueID();
    featureModel.addConjecture(new Conjecture(conjectureId, new FeatureTerm(featureModel.getRoot())));
    (conjectures || []).push(conjectureId);
  }

  for (const solverId of SOLVERS) {
    exports.assertAnalysisResults(solverId, featureModel, consistency, conjectures, commonFeatures, uniqueFeatures, deadFeatures, possibleConfigurations);
  }
};

exports.assertAnalysisResults = function (solverId, featureModel, consistency, confirmedConjectures = null, commonFeatures = null, uniqueFeatures = null, deadFeatures = null, possibleConfigurations = null) {
  test(`Request to ${solverId} should return correct consistency`, done => {
    SolverFarm.executeAnalysis(solverId, Analysis.CONSISTENCY, featureModel.getId(), featureModel.getFormulae()).then(data => {
      assert.deepStrictEqual(data.result, consistency);
      done();
    }).catch(data => {
      done(exports.createExpectedResolvedError(data));
    });
  });

  if (consistency && confirmedConjectures) {
    test(`Request to ${solverId} should return correct confirmed conjecture set`, done => {
      SolverFarm.executeAnalysis(solverId, Analysis.CONJECTURES, featureModel.getId(), featureModel.getFormulae()).then(data => {
        assert.deepStrictEqual(new Set(data.result), new Set(confirmedConjectures));
        done();
      }).catch(data => {
        done(exports.createExpectedResolvedError(data));
      });
    });
  }

  if (consistency && commonFeatures) {
    test(`Request to ${solverId} should return correct common feature set`, done => {
      SolverFarm.executeAnalysis(solverId, Analysis.COMMONFEATURES, featureModel.getId(), featureModel.getFormulae()).then(data => {
        assert.deepStrictEqual(new Set(data.result), new Set(commonFeatures.map(id => id.toString())));
        done();
      }).catch(data => {
        done(exports.createExpectedResolvedError(data));
      });
    });

    test(`Request to ${solverId} should return an atomic set containing the common features`, done => {
      SolverFarm.executeAnalysis(solverId, Analysis.ATOMICSETS, featureModel.getId(), featureModel.getFormulae()).then(data => {
        assert.ok(commonFeatures.length === 1 || data.result.some(atomicSet => {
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
      SolverFarm.executeAnalysis(solverId, Analysis.UNIQUEFEATURES, featureModel.getId(), featureModel.getFormulae()).then(data => {
        assert.deepStrictEqual(new Set(data.result), new Set(uniqueFeatures.map(id => id.toString())));
        done();
      }).catch(data => {
        done(exports.createExpectedResolvedError(data));
      });
    });
  }

  if (consistency && deadFeatures) {
    test(`Request to ${solverId} should return correct dead feature set`, done => {
      SolverFarm.executeAnalysis(solverId, Analysis.DEADFEATURES, featureModel.getId(), featureModel.getFormulae()).then(data => {
        assert.deepStrictEqual(new Set(data.result), new Set(deadFeatures.map(id => id.toString())));
        done();
      }).catch(data => {
        done(exports.createExpectedResolvedError(data));
      });
    });
  }

  if (!featureModel.containsGENORGroup() && possibleConfigurations) {
    test(`Request to ${solverId} should return correct number of possible configurations`, done => {
      SolverFarm.executeAnalysis(solverId, Analysis.POSSIBLECONFIGURATIONS, featureModel.getId(), featureModel.getFormulae()).then(data => {
        assert.deepStrictEqual(new BigNumber(data.result.toString()).toString(), consistency ? possibleConfigurations.toString() : '0');
        done();
      }).catch(data => {
        done(exports.createExpectedResolvedError(data));
      });
    });
  }
};

function setsAreEqual (set1, set2) {
  if (set1 !== set2) {
    if (!set1 || !set2) {
      return false;
    }

    for (const element of set1) {
      if (!set2.has(element)) {
        return false;
      }
    }

    for (const element of set2) {
      if (!set1.has(element)) {
        return false;
      }
    }
  }

  return true;
}

exports.assertEqualIdSet = function (actualSet, expectedIds) {
  const actualIdSet = new Set(Array.from(actualSet).map(element => element.getId()));
  const expectedIdSet = new Set(expectedIds);
  assert.strictEqual(actualIdSet.size, expectedIdSet.size, `Expected size: ${expectedIdSet.size} - Actual size: ${actualIdSet.size}`);

  const difference1 = new Set([...actualIdSet].filter(id => !expectedIdSet.has(id)));
  const difference2 = new Set([...expectedIdSet].filter(id => !actualIdSet.has(id)));
  assert.strictEqual(difference1.size + difference2.size, 0, `Expected: ${Array.from(expectedIdSet).join(', ')} - Actual: ${Array.from(actualIdSet).join(', ')}`);
};

exports.fama = {};

exports.fama.testAnalysis = function (gfmFile, analysisId, expected) {
  const importer = new glencoe.GFMImporter();

  importer.once(glencoe.Importer.COMPLETE, () => {
    const featureModel = importer.getModels().values().next().value;

    for (const solverId of SOLVERS) {
      test(`Request to ${solverId} should return expected result for analysis ${analysisId}`, done => {
        SolverFarm.executeAnalysis(solverId, analysisId, featureModel.getId(), featureModel.getFormulae()).then(data => {
          assert.deepStrictEqual(data.result, expected);
          done();
        }).catch(data => {
          done(exports.createExpectedResolvedError(data));
        });
      });
    }
  });

  importer.import(fs.readFileSync(gfmFile));
};

exports.fama.testProduct = function (gfmFile, selectedFeatures, expected) {
  const importer = new glencoe.GFMImporter();

  importer.once(glencoe.Importer.COMPLETE, () => {
    const featureModel = importer.getModels().values().next().value;

    const featureIds = Array.from(featureModel.getFeatures().keys());
    selectedFeatures.forEach(featureId => {
      if (!featureIds.includes(featureId)) {
        throw new Error('Unknown feature');
      }
    });

    const conjectureId = generateUniqueID();
    const conjectureTerm = new NotTerm(new AndTerm(featureIds.map(featureId => {
      let featureTerm = new FeatureTerm(featureModel.getFeature(featureId));
      if (!selectedFeatures.includes(featureId)) {
        featureTerm = new NotTerm(featureTerm);
      }
      return featureTerm;
    })));
    featureModel.addConjecture(new Conjecture(conjectureId, conjectureTerm));

    for (const solverId of SOLVERS) {
      test(`Request to ${solverId} should return expected result for a conjecture that checks the buildability of a product`, done => {
        SolverFarm.executeAnalysis(solverId, Analysis.CONJECTURES, featureModel.getId(), featureModel.getFormulae()).then(data => {
          assert.strictEqual(!data.result.includes(conjectureId), expected);
          done();
        }).catch(data => {
          done(exports.createExpectedResolvedError(data));
        });
      });
    }
  });

  importer.import(fs.readFileSync(gfmFile));
};

exports.fama.testMetric = function (gfmFile, metric, ...args) {
  const EPSILON = 0.01;

  if (args.length === 0) {
    throw new Error('Missing argument');
  } else if (args.length > 2) {
    throw new Error('Too many arguments');
  }

  const featureId = args.length === 2 ? args[0] : null;
  const expected = args[args.length - 1];

  let analysisId = null;
  if (metric instanceof glencoe.Variability) {
    analysisId = Analysis.POSSIBLECONFIGURATIONS;
  } else if (metric instanceof glencoe.Commonality) {
    analysisId = Analysis.COMMONALITIES;
  } else {
    throw new Error('Unsupported metric');
  }

  const importer = new glencoe.GFMImporter();

  importer.once(glencoe.Importer.COMPLETE, () => {
    const featureModel = importer.getModels().values().next().value;

    for (const solverId of SOLVERS) {
      test(`Metric ${metric.getName()} should return expected value`, done => {
        SolverFarm.executeAnalysis(solverId, analysisId, featureModel.getId(), featureModel.getFormulae()).then(data => {
          metric.setModel(featureModel);
          if (featureId) {
            metric.setFeature(featureModel.getFeature(featureId));
          }

          switch (analysisId) {
            case Analysis.CONSISTENCY:
              featureModel.setIsConsistent(data.result);
              break;
            case Analysis.COMMONFEATURES:
              featureModel.setCommonFeatures(data.result);
              break;
            case Analysis.UNIQUEFEATURES:
              featureModel.setUniqueFeatures(data.result);
              break;
            case Analysis.DEADFEATURES:
              featureModel.setDeadFeatures(data.result);
              break;
            case Analysis.COMMONALITIES:
              featureModel.setCommonalities(data.result);
              break;
            case Analysis.CONJECTURES:
              featureModel.getConjectures().forEach(conjecture => {
                conjecture.setStatus(data.result.includes(conjecture.getId()));
              });
              break;
            case Analysis.POSSIBLECONFIGURATIONS:
              featureModel.setPossibleConfigurations(new BigNumber(data.result));
              break;
            case Analysis.ATOMICSETS:
              featureModel.setAtomicSets(data.result);
              break;
          }

          if (metric instanceof glencoe.Variability) {
            const delta = metric.getValue().minus(expected).abs();
            assert.ok(delta.isLessThanOrEqualTo(EPSILON), delta);
            done();
          } else if (metric instanceof glencoe.Commonality) {
            const delta = Math.abs(metric.getValue() - expected);
            assert.ok(delta <= EPSILON, delta);
            done();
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
