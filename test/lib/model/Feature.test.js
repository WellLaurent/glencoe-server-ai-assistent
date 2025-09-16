const assert = require('assert');

const Common = require('../../src/Common');
const Feature = require('../../src/model/Feature');
const FeatureType = require('../../src/model/FeatureType');
const FeatureModel = require('../../src/model/FeatureModel');

suite('new Feature()', () => {
  test('should not allow creation of feature with invalid characters in ID', () => {
    assert.throws(() => {
      new Feature('te\\st', 'Truck'); // eslint-disable-line no-new
    });
    assert.throws(() => {
      new Feature('<img src="https://upload.wikimedia.org/wikipedia/commons/f/fb/718smiley.svg" alt="Smiley face" onload="alert("This might be vulnerable somehow");">', 'Truck'); // eslint-disable-line no-new
    });
  });

  test('should not allow creation of feature with invalid characters in name', () => {
    assert.throws(() => {
      new Feature(Common.generateUniqueID(), 'te\\st'); // eslint-disable-line no-new
    });
    assert.throws(() => {
      new Feature(Common.generateUniqueID(), '<img src="https://upload.wikimedia.org/wikipedia/commons/f/fb/718smiley.svg" alt="Smiley face" onload="alert("This might be vulnerable somehow");">'); // eslint-disable-line no-new
    });
  });
});

const feature1Id = '1';
const feature2Id = '2';
const feature3Id = '3';

const feature1Name = 'Truck';
const feature2Name = 'Engine';
const feature3Name = 'Tires';

const truck = new Feature(feature1Id, feature1Name, false, FeatureType.FEATURE);
const engine = new Feature(feature2Id, feature2Name, false, FeatureType.FEATURE);
const tires = new Feature(feature3Id, feature3Name, false, FeatureType.FEATURE);
const knobs = new Feature('4', 'Knobs', true, FeatureType.FEATURE);

truck.addChild(engine);
truck.addChild(tires);

tires.addChild(knobs);

const featureModel = new FeatureModel(Common.generateUniqueID(), 'TruckModel', truck);

suite('Feature.getId()', () => {
  test('should return the id of the feature 1', () => {
    assert.strictEqual(truck.getId(), feature1Id);
  });

  test('should return the id of the feature 2', () => {
    assert.strictEqual(engine.getId(), feature2Id);
  });

  test('should return the id of the feature 3', () => {
    assert.strictEqual(tires.getId(), feature3Id);
  });
});

suite('Feature.getParent()', () => {
  test('should return null for the root feature', () => {
    assert.strictEqual(truck.getParent(), null);
  });

  test('should return the root feature for the first child feature', () => {
    assert.strictEqual(engine.getParent(), truck);
  });

  test('should return the root feature for the second child feature', () => {
    assert.strictEqual(tires.getParent(), truck);
  });
});

suite('Feature.isParent()', () => {
  test('should return true for direct parents', () => {
    assert.ok(engine.isParent(truck));
    assert.ok(tires.isParent(truck));
  });

  test('should return false for siblings', () => {
    assert.strictEqual(engine.isParent(tires), false);
  });

  test('should return false for indirect parents', () => {
    assert.strictEqual(knobs.isParent(truck), false);
  });

  test('should return true for indirect parents if second arguments is true', () => {
    assert.ok(knobs.isParent(truck, true));
  });
});

suite('Feature.getDepth()', () => {
  test('should return 0 for the root feature', () => {
    assert.strictEqual(truck.getDepth(), 0);
  });

  test('should return 1 if the argument is the first child feature of the root feature', () => {
    assert.strictEqual(engine.getDepth(), 1);
  });

  test('should return 1 if the argument is the second child feature of the root feature', () => {
    assert.strictEqual(tires.getDepth(), 1);
  });
});

suite('Feature.getChild()', () => {
  test('should return first child on index 0', () => {
    assert.strictEqual(truck.getChild(0), engine);
  });

  test('should return second child on index 1', () => {
    assert.strictEqual(truck.getChild(1), tires);
  });
});

suite('Feature.getModel()', () => {
  test('should return the model whose root feature it is', () => {
    assert.strictEqual(truck.getModel(), featureModel);
  });
});

suite('Feature.getIndex()', () => {
  test('should return the correct index for each feature', () => {
    Array.from(featureModel.getFeatures().values()).forEach(feature => {
      assert.strictEqual(featureModel.getFeatureByIndex(feature.getIndex()), feature);
    });
  });
});

suite('Feature.removeChild()', () => {
  test('should be no children left after removing two children', () => {
    truck.removeChild(engine);
    truck.removeChild(tires);
    assert.strictEqual(truck.getChildren().length, 0);
  });
});

suite('Feature.setCardinalities()', () => {
  test('should throw no error if setting minimal = null and maximal = null', () => {
    const feature = new Feature('R', 'R', true, FeatureType.GENOR);
    assert.doesNotThrow(() => { feature.setCardinalities(null, null); }, Error);
  });

  test('should throw an error if setting minimal = null XOR maximal = null', () => {
    const feature = new Feature('R', 'R', true, FeatureType.GENOR);
    assert.throws(() => { feature.setCardinalities(1, null); }, Error);
    assert.throws(() => { feature.setCardinalities(null, 1); }, Error);
  });

  test('should throw an error if setting minimal = 0', () => {
    const feature = new Feature('R', 'R', true, FeatureType.GENOR);
    assert.throws(() => { feature.setCardinalities(0, 1); }, TypeError);
  });

  test('should throw an error if setting maximal = 0', () => {
    const feature = new Feature('R', 'R', true, FeatureType.GENOR);
    assert.throws(() => { feature.setCardinalities(1, 0); }, TypeError);
  });

  test('should throw no error if setting minimal = maximal', () => {
    const feature = new Feature('R', 'R', true, FeatureType.GENOR);
    assert.doesNotThrow(() => { feature.setCardinalities(2, 2); }, Error);
  });

  test('should throw an error if setting minimal greater than maximal', () => {
    const feature = new Feature('R', 'R', true, FeatureType.GENOR);
    assert.throws(() => { feature.setCardinalities(3, 2); }, Error);
  });
});
