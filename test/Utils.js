const assert = require('node:assert');
const fs = require('node:fs');

const BigNumber = require('bignumber.js');

const glencoe = require('../src/lib/glencoe-lib');
const Analysis = glencoe.Analysis;
const Conjecture = glencoe.Conjecture;
const Feature = glencoe.Feature;
const FeatureModel = glencoe.FeatureModel;
const FeatureTerm = glencoe.FeatureTerm;
const FeatureType = glencoe.FeatureType;
const generateUniqueID = glencoe.Common.generateUniqueID;

const License = require('../src/server/License');
const SolverFarm = require('../src/server/solver/SolverFarm');

exports.SOLVERS = ['CLASP', 'MICROSAT', 'MINIC2D', 'MINISAT', 'PICOSAT', 'SPASS', 'SPUR'];

exports.disableLicense = function () {
  License.disable();
};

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

  for (const solverId of exports.SOLVERS) {
    exports.assertAnalysisResults(solverId, featureModel, consistency, conjectures, commonFeatures, uniqueFeatures, deadFeatures, possibleConfigurations);
  }
};

exports.assertAnalysisResults = async function (solverId, featureModel, consistency, confirmedConjectures = null, commonFeatures = null, uniqueFeatures = null, deadFeatures = null, possibleConfigurations = null) {
  test(`Request to ${solverId} should return correct consistency`, async () => {
    const output = await SolverFarm.executeAnalysis(solverId, Analysis.CONSISTENCY, featureModel.getId(), featureModel.getFormulae());
    assert.deepStrictEqual(output.result, consistency);
  });

  if (consistency && confirmedConjectures) {
    test(`Request to ${solverId} should return correct confirmed conjecture set`, async () => {
      const output = await SolverFarm.executeAnalysis(solverId, Analysis.CONJECTURES, featureModel.getId(), featureModel.getFormulae());
      assert.deepStrictEqual(new Set(output.result), new Set(confirmedConjectures));
    });
  }

  if (consistency && commonFeatures) {
    test(`Request to ${solverId} should return correct common feature set`, async () => {
      const output = await SolverFarm.executeAnalysis(solverId, Analysis.COMMONFEATURES, featureModel.getId(), featureModel.getFormulae());
      assert.deepStrictEqual(new Set(output.result), new Set(commonFeatures.map(id => id.toString())));
    });

    test(`Request to ${solverId} should return an atomic set containing the common features`, async () => {
      const output = await SolverFarm.executeAnalysis(solverId, Analysis.ATOMICSETS, featureModel.getId(), featureModel.getFormulae());
      assert.ok(commonFeatures.length === 1 || output.result.some(atomicSet => {
        return setsAreEqual(new Set(atomicSet), new Set(commonFeatures.map(id => id.toString())));
      }));
    });
  }

  if (!featureModel.containsGENORGroup() && consistency && uniqueFeatures) {
    test(`Request to ${solverId} should return correct unique feature set`, async () => {
      const output = await SolverFarm.executeAnalysis(solverId, Analysis.UNIQUEFEATURES, featureModel.getId(), featureModel.getFormulae());
      assert.deepStrictEqual(new Set(output.result), new Set(uniqueFeatures.map(id => id.toString())));
    });
  }

  if (consistency && deadFeatures) {
    test(`Request to ${solverId} should return correct dead feature set`, async () => {
      const output = await SolverFarm.executeAnalysis(solverId, Analysis.DEADFEATURES, featureModel.getId(), featureModel.getFormulae());
      assert.deepStrictEqual(new Set(output.result), new Set(deadFeatures.map(id => id.toString())));
    });
  }

  if (!featureModel.containsGENORGroup() && possibleConfigurations) {
    test(`Request to ${solverId} should return correct number of possible configurations`, async () => {
      const output = await SolverFarm.executeAnalysis(solverId, Analysis.POSSIBLECONFIGURATIONS, featureModel.getId(), featureModel.getFormulae());
      assert.deepStrictEqual(new BigNumber(output.result.toString()).toString(), consistency ? possibleConfigurations.toString() : '0');
    });
  }
};

exports.assertFeatureSet = function (actualSetOfFeatures, expectedFeatureIds) {
  const actualIdSet = new Set(Array.from(actualSetOfFeatures).map(element => element.getId()));
  const expectedIdSet = Array.isArray(expectedFeatureIds) ? new Set(expectedFeatureIds) : expectedFeatureIds;

  assert.ok(setsAreEqual(actualIdSet, expectedIdSet));
};

exports.assertEqualSets = function (actual, expected) {
  assert.ok(setsAreEqual(actual, expected));
};

function setsAreEqual (actual, expected) {
  return actual.size === expected.size && [...actual].every(element => expected.has(element));
}
