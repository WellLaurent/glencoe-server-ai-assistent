const { suite, test } = require('node:test');
const assert = require('node:assert');

const FeatureType = require('../../src/lib/glencoe-lib').FeatureType;

const Utils = require('../Utils');
const SolverFarm = require('../../src/server/solver/SolverFarm');

const License = require('../../src/server/License');
License.disable();

suite('SolverFarm.convertToDIMACS()', function () {
  this.timeout(SolverFarm.TIMEOUT * 1.1);

  test('should convert a simple model', async () => {
    const featureModel = Utils.buildModel(3, 0, FeatureType.FEATURE);
    SolverFarm.convertToDIMACS(featureModel.getId(), featureModel.getFormulae()).then(data => {
      assert.ok(typeof data.result !== 'undefined');
    }).catch(data => {
      return Promise.reject(Utils.createExpectedResolvedError(data));
    });
  });

  test('should convert a complex GENOR feature (with renaming)', async () => {
    const featureModel = Utils.buildModel(5, 5, FeatureType.GENOR, 2, 4);
    SolverFarm.convertToDIMACS(featureModel.getId(), featureModel.getFormulae()).then(data => {
      assert.ok(typeof data.result !== 'undefined');
    }).catch(data => {
      return Promise.reject(Utils.createExpectedResolvedError(data));
    });
  });
});
