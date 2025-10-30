const assert = require('node:assert');

const FeatureType = require('../../src/lib/glencoe-lib').FeatureType;

const SolverFarm = require('../../src/server/solver/SolverFarm');
const Utils = require('../Utils');

Utils.disableLicense();

suite('SolverFarm.convertToDIMACS()', function () {
  test('should convert a simple model', async () => {
    const featureModel = Utils.buildModel(3, 0, FeatureType.FEATURE);

    const output = await SolverFarm.convertToDIMACS(featureModel.getId(), featureModel.getFormulae());
    assert.ok(typeof output.result === 'string');
  });

  test('should convert a complex GENOR feature (with renaming)', async () => {
    const featureModel = Utils.buildModel(5, 5, FeatureType.GENOR, 2, 4);

    const output = await SolverFarm.convertToDIMACS(featureModel.getId(), featureModel.getFormulae());
    assert.ok(typeof output.result === 'string');
  });
});
