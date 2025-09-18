const assert = require('assert');

const glencoe = require('../../src/lib/glencoe-lib');
const Analysis = glencoe.Analysis;
const FeatureType = glencoe.FeatureType;

const Utils = require('../Utils');
const SolverFarm = require('../../src/server/solver/SolverFarm');

const License = require('../../src/server/License');
License.disable();

suite('SolverFarm.executeAnalysis()', function () {
  this.timeout(35000);

  suite('Invalid request parameters', () => {
    const featureModel = Utils.buildModel(3, 0, FeatureType.FEATURE);

    test('should resolve request even with unknown solver', done => {
      SolverFarm.executeAnalysis('UNKNOWN_SOLVER', Analysis.CONSISTENCY, featureModel.getId(), featureModel.getFormulae()).then(data => {
        assert.ok(typeof data.result === 'boolean');
        done();
      }).catch(data => {
        done(Utils.createExpectedResolvedError(data));
      });
    });

    test('should reject request on unknown analysis', done => {
      SolverFarm.executeAnalysis('CLASP', 'UNKNOWN_ANALYSIS', featureModel.getId(), featureModel.getFormulae()).then(data => {
        done(Utils.createExpectedRejectedError(data));
      }).catch(data => {
        assert.ok(data.message);
        done();
      });
    });
  });

  suite('Simple root feature with no optional child', () => {
    Utils.testModel(Utils.buildModel(3, 0, FeatureType.FEATURE), true, [], [0, 1, 2, 3], [0, 1, 2, 3], [], 1);
  });

  suite('Simple root feature with 1 optional child', () => {
    Utils.testModel(Utils.buildModel(3, 1, FeatureType.FEATURE), true, [], [0, 2, 3], [1], [], 2);
  });

  suite('Simple root feature with 2 optional children', () => {
    Utils.testModel(Utils.buildModel(3, 2, FeatureType.FEATURE), true, [], [0, 3], [], [], 4);
  });

  suite('Simple root feature with 3 optional children', () => {
    Utils.testModel(Utils.buildModel(3, 3, FeatureType.FEATURE), true, [], [0], [], [], 8);
  });

  suite('XOR root feature with no optional child', () => {
    Utils.testModel(Utils.buildModel(3, 0, FeatureType.XOR), false);
  });

  suite('XOR root feature with 1 optional child', () => {
    Utils.testModel(Utils.buildModel(3, 1, FeatureType.XOR), false);
  });

  suite('XOR root feature with 2 optional children', () => {
    Utils.testModel(Utils.buildModel(3, 2, FeatureType.XOR), true, [], [0, 3], [0, 3], [1, 2], 1);
  });

  suite('XOR root feature with 3 optional children', () => {
    Utils.testModel(Utils.buildModel(3, 3, FeatureType.XOR), true, [], [0], [1, 2, 3], [], 3);
  });

  suite('OR root feature with no optional child', () => {
    Utils.testModel(Utils.buildModel(3, 0, FeatureType.OR), true, [], [0, 1, 2, 3], [0, 1, 2, 3], [], 1);
  });

  suite('OR root feature with 1 optional child', () => {
    Utils.testModel(Utils.buildModel(3, 1, FeatureType.OR), true, [], [0, 2, 3], [1], [], 2);
  });

  suite('OR root feature with 2 optional children', () => {
    Utils.testModel(Utils.buildModel(3, 2, FeatureType.OR), true, [], [0, 3], [], [], 4);
  });

  suite('OR root feature with 3 optional children', () => {
    Utils.testModel(Utils.buildModel(3, 3, FeatureType.OR), true, [], [0], [], [], 7);
  });

  suite('GENOR root feature with cardinalities 1-1 and 3 optional children', () => { // = XOR
    Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 1, 1), true, [], [0], [1, 2, 3], [], 3);
  });

  suite('GENOR root feature with cardinalities 2-2 and 3 optional children', () => {
    Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 2, 2), true, [], [0], null, [], null);
  });

  suite('GENOR root feature with cardinalities 3-3 and 3 optional children', () => {
    Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 3, 3), true, [], [0, 1, 2, 3], null, [], null);
  });

  suite('GENOR root feature with cardinalities 1-2 and 3 optional children', () => {
    Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 1, 2), true, [], [0], null, [], null);
  });

  suite('GENOR root feature with cardinalities 2-3 and 3 optional children', () => {
    Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 2, 3), true, [], [0], null, [], null);
  });

  suite('GENOR root feature with cardinalities 1-3 and 3 optional children', () => { // = OR
    Utils.testModel(Utils.buildModel(3, 3, FeatureType.GENOR, 1, 3), true, [], [0], [], [], 7);
  });

  suite('GENOR root feature with cardinalities 1-1 and 2 optional children', () => { // = XOR
    Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 1, 1), true, [], [0, 3], [0, 3], [1, 2], 1);
  });

  suite('GENOR root feature with cardinalities 2-2 and 2 optional children', () => {
    Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 2, 2), true, [], [0, 3], null, [], null);
  });

  suite('GENOR root feature with cardinalities 3-3 and 2 optional children', () => {
    Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 3, 3), true, [], [0, 1, 2, 3], null, [], null);
  });

  suite('GENOR root feature with cardinalities 1-2 and 2 optional children', () => {
    Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 1, 2), true, [], [0, 3], null, [], null);
  });

  suite('GENOR root feature with cardinalities 2-3 and 2 optional children', () => {
    Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 2, 3), true, [], [0, 3], null, [], null);
  });

  suite('GENOR root feature with cardinalities 1-3 and 2 optional children', () => { // = OR
    Utils.testModel(Utils.buildModel(3, 2, FeatureType.GENOR, 1, 3), true, [], [0, 3], [], [], 4);
  });

  suite('GENOR root feature with cardinalities 1-1 and 1 optional child', () => { // = XOR
    Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 1, 1), false);
  });

  suite('GENOR root feature with cardinalities 2-2 and 1 optional child', () => {
    Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 2, 2), true, [], [0, 2, 3], null, [1], null);
  });

  suite('GENOR root feature with cardinalities 3-3 and 1 optional child', () => {
    Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 3, 3), true, [], [0, 1, 2, 3], null, [], null);
  });

  suite('GENOR root feature with cardinalities 1-2 and 1 optional child', () => {
    Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 1, 2), true, [], [0, 2, 3], null, [1], null);
  });

  suite('GENOR root feature with cardinalities 2-3 and 1 optional child', () => {
    Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 2, 3), true, [], [0, 2, 3], null, [], null);
  });

  suite('GENOR root feature with cardinalities 1-3 and 1 optional child', () => { // = OR
    Utils.testModel(Utils.buildModel(3, 1, FeatureType.GENOR, 1, 3), true, [], [0, 2, 3], [1], [], 2);
  });

  suite('GENOR root feature with cardinalities 1-1 and no optional child', () => { // = XOR
    Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 1, 1), false);
  });

  suite('GENOR root feature with cardinalities 2-2 and no optional child', () => {
    Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 2, 2), false);
  });

  suite('GENOR root feature with cardinalities 3-3 and no optional child', () => {
    Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 3, 3), true, [], [0, 1, 2, 3], null, [], null);
  });

  suite('GENOR root feature with cardinalities 1-2 and no optional child', () => {
    Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 1, 2), false);
  });

  suite('GENOR root feature with cardinalities 2-3 and no optional child', () => {
    Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 2, 3), true, [], [0, 1, 2, 3], null, [], null);
  });

  suite('GENOR root feature with cardinalities 1-3 and no optional child', () => { // = OR
    Utils.testModel(Utils.buildModel(3, 0, FeatureType.GENOR, 1, 3), true, [], [0, 1, 2, 3], [0, 1, 2, 3], [], 1);
  });

  suite('GENOR root feature with cardinalities 2-4 and 4 optional children', () => {
    Utils.testModel(Utils.buildModel(5, 4, FeatureType.GENOR, 2, 4), true, [], [0, 5], null, [], null);
  });

  suite('GENOR root feature with cardinalities 2-4 and 3 optional children', () => {
    Utils.testModel(Utils.buildModel(5, 3, FeatureType.GENOR, 2, 4), true, [], [0, 4, 5], null, [], null);
  });

  suite('GENOR root feature with cardinalities 2-4 and 2 optional children', () => {
    Utils.testModel(Utils.buildModel(5, 2, FeatureType.GENOR, 2, 4), true, [], [0, 3, 4, 5], null, [], null);
  });

  suite('GENOR root feature with cardinalities 1-3 and 1 optional children', () => {
    Utils.testModel(Utils.buildModel(5, 1, FeatureType.GENOR, 1, 3), false);
  });

  suite('Feature model from Bachelor thesis by Anna Schmitt', () => {
    Utils.importAndTestModel('./test/models/BachelorThesisAnnaSchmitt.gfm.json', true, [
      'ck03jtnw900003h5jtffgz2hg',
      'ck03ju55900013h5jtnmpx2h6',
      'ck03jufgd00023h5jdw944yg1',
      'ck03juk4900033h5jp412znoz',
      'ck03juyix00043h5jhczrj2m5',
      'ck03jvgt600053h5jmgbf78v4',
      'ck03jvv7n00063h5jfal3126a',
      'ck03jw7xa00073h5j5z1i4w84',
      'ck03jznqt00093h5j0yc1gza9'
    ], ['A', 'B'], [], ['C1'], 4);
  });

  suite("Demo feature model 'Truck'", () => {
    Utils.importAndTestModel('./src/webapp/assets/Truck.gfm.json', true, [
      'cjw2d0sif00023b5jywwuua58',
      'cjw2d3o2r00053b5j7g18cnsf',
      'cjw2dm5yv000c3b5js5g1p5av',
      'cjw2dvzc9000e3b5jyygaed64',
      'cjw2dy1eg000f3b5j8ry7xlon'
    ], [
      'truck',
      'weight',
      'type',
      'engine',
      'cabin',
      'axles',
      'count',
      'drivetrain'
    ], [], ['2beds'], 360);
  });

  suite('Complex GENOR root feature', () => {
    const featureModel = Utils.buildModel(5, 5, FeatureType.GENOR, 2, 4);

    test('should reject request after timeout', done => {
      SolverFarm.executeAnalysis('CLASP', Analysis.POSSIBLECONFIGURATIONS, featureModel.getId(), featureModel.getFormulae()).then(data => {
        done(Utils.createExpectedRejectedError(data));
      }).catch(data => {
        assert.ok(data.message);
        done();
      });
    });
  });
});
