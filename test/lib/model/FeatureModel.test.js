const assert = require('assert');

const Common = require('../../src/Common');
const Constraint = require('../../src/model/Constraint');
const Feature = require('../../src/model/Feature');
const FeatureModel = require('../../src/model/FeatureModel');
const FeatureType = require('../../src/model/FeatureType');
const ExcludesTerm = require('../../src/model/term/ExcludesTerm');
const FeatureTerm = require('../../src/model/term/FeatureTerm');
const ImpliesTerm = require('../../src/model/term/ImpliesTerm');
const FormulaField = require('../../src/formula/FormulaField');

const truck = new Feature('1', 'Truck', true, FeatureType.FEATURE);
const engine = new Feature('2', 'Engine', true, FeatureType.FEATURE);
const tires = new Feature('3', 'Tires', true, FeatureType.FEATURE);

truck.addChild(engine);
truck.addChild(tires);

const modelId = '0';
const modelName = 'FeatureModel';

const model = new FeatureModel(modelId, modelName, truck);

suite('FeatureModel.getId()', () => {
  test('should return the id of the feature model', () => {
    assert.strictEqual(model.getId(), modelId);
  });
});

suite('FeatureModel.getName()', () => {
  test('should return the name of the feature model', () => {
    assert.strictEqual(model.getName(), modelName);
  });
});

suite('FeatureModel.getRoot()', () => {
  test('should return the root feature of the feature model', () => {
    assert.strictEqual(model.getRoot(), truck);
  });
});

suite('FeatureModel.containsGENORGroup()', () => {
  test('should return false if GENOR cardinalities are 1/1', () => {
    const genor = new Feature(Common.generateUniqueID(), 'genor', true, FeatureType.GENOR);
    genor.setCardinalities(1, 1);
    const a = new Feature(Common.generateUniqueID(), 'a');
    const b = new Feature(Common.generateUniqueID(), 'b');
    const c = new Feature(Common.generateUniqueID(), 'c');
    genor.addChild(a);
    genor.addChild(b);
    genor.addChild(c);

    const featureModel = new FeatureModel(Common.generateUniqueID(), 'genor', genor);

    assert.strictEqual(featureModel.containsGENORGroup(), false);
  });

  test('should return false if GENOR cardinalities are 1/#children', () => {
    const genor = new Feature(Common.generateUniqueID(), 'genor', true, FeatureType.GENOR);
    genor.setCardinalities(1, 3);
    const a = new Feature(Common.generateUniqueID(), 'a');
    const b = new Feature(Common.generateUniqueID(), 'b');
    const c = new Feature(Common.generateUniqueID(), 'c');
    genor.addChild(a);
    genor.addChild(b);
    genor.addChild(c);

    const featureModel = new FeatureModel(Common.generateUniqueID(), 'genor', genor);

    assert.strictEqual(featureModel.containsGENORGroup(), false);
  });

  test('should return false if GENOR cardinalities are 1/1=#children', () => {
    const genor = new Feature(Common.generateUniqueID(), 'genor', true, FeatureType.GENOR);
    genor.setCardinalities(1, 1);
    const a = new Feature(Common.generateUniqueID(), 'a');
    genor.addChild(a);

    const featureModel = new FeatureModel(Common.generateUniqueID(), 'genor', genor);

    assert.strictEqual(featureModel.containsGENORGroup(), false);
  });

  test('should return true if GENOR cardinalities are neither 1/1 nor 1/#children', () => {
    const genor = new Feature(Common.generateUniqueID(), 'genor', true, FeatureType.GENOR);
    genor.setCardinalities(1, 2);
    const a = new Feature(Common.generateUniqueID(), 'a');
    const b = new Feature(Common.generateUniqueID(), 'b');
    const c = new Feature(Common.generateUniqueID(), 'c');
    genor.addChild(a);
    genor.addChild(b);
    genor.addChild(c);

    const featureModel = new FeatureModel(Common.generateUniqueID(), 'genor', genor);

    assert.strictEqual(featureModel.containsGENORGroup(), true);
  });
});

suite('new FeatureModel()', () => {
  test('should not allow creation of feature model with invalid characters in ID', () => {
    assert.throws(() => {
      new FeatureModel('te"st', 'Truck', new Feature(Common.generateUniqueID(), 'Truck')); // eslint-disable-line no-new
    });
    assert.throws(() => {
      new FeatureModel('<img src="https://upload.wikimedia.org/wikipedia/commons/f/fb/718smiley.svg" alt="Smiley face" onload="alert("This might be vulnerable somehow");">', 'Truck', new Feature(Common.generateUniqueID(), 'Truck')); // eslint-disable-line no-new
    });
  });

  test('should not allow creation of feature model with invalid characters in name', () => {
    assert.throws(() => {
      new FeatureModel(Common.generateUniqueID(), 'te"st', new Feature(Common.generateUniqueID(), 'Truck')); // eslint-disable-line no-new
    });
    assert.throws(() => {
      new FeatureModel(Common.generateUniqueID(), '<img src="https://upload.wikimedia.org/wikipedia/commons/f/fb/718smiley.svg" alt="Smiley face" onload="alert("This might be vulnerable somehow");">', new Feature(Common.generateUniqueID(), 'Truck')); // eslint-disable-line no-new
    });
  });

  test('should not allow creation of feature model with two features of same id', () => {
    const featureId = '1';

    const truck = new Feature(featureId, 'Truck', true, FeatureType.FEATURE);
    const engine = new Feature(featureId, 'Engine', true, FeatureType.FEATURE);
    truck.addChild(engine);

    assert.throws(() => {
      new FeatureModel(Common.generateUniqueID(), 'Truck', truck); // eslint-disable-line no-new
    });
  });

  test('should not allow creation of feature model with two constraints of same id', () => {
    const truck = new Feature('1', 'Truck', true, FeatureType.FEATURE);
    const engine = new Feature('2', 'Engine', true, FeatureType.FEATURE);
    const tires = new Feature('3', 'Tires', true, FeatureType.FEATURE);
    truck.addChild(engine);
    truck.addChild(tires);

    const constraintId = 'C1';

    const featureModel = new FeatureModel(Common.generateUniqueID(), 'Truck', truck);
    featureModel.addConstraint(new Constraint(constraintId, new ExcludesTerm(new FeatureTerm(truck), new FeatureTerm(engine))));

    assert.throws(() => {
      featureModel.addConstraint(new Constraint(constraintId, new ExcludesTerm(new FeatureTerm(truck), new FeatureTerm(tires))));
    });
  });

  test('should allow creation of two feature model with two root features of same id', () => {
    const rootFeatureId = '1';
    const truck1 = new Feature(rootFeatureId, 'Truck', true, FeatureType.FEATURE);
    const truck2 = new Feature(rootFeatureId, 'Truck', true, FeatureType.FEATURE);

    assert.doesNotThrow(() => {
      new FeatureModel(Common.generateUniqueID(), 'Truck1', truck1); // eslint-disable-line no-new
      new FeatureModel(Common.generateUniqueID(), 'Truck2', truck2); // eslint-disable-line no-new
    });
  });

  test('should allow creation of feature model with model, feature and constraint of same id', () => {
    const elementId = 'XXX';

    const truck = new Feature(elementId, 'Truck', true, FeatureType.FEATURE);
    const engine = new Feature('E2', 'Engine', true, FeatureType.FEATURE);
    const tires = new Feature('E3', 'Tires', true, FeatureType.FEATURE);
    truck.addChild(engine);
    truck.addChild(tires);

    assert.doesNotThrow(() => {
      const featureModel = new FeatureModel(elementId, 'Truck', truck);
      featureModel.addConstraint(new Constraint(elementId, new ExcludesTerm(new FeatureTerm(engine), new FeatureTerm(tires))));
    });
  });
});

suite('FeatureModel.clone()', () => {
  const truck = new Feature('F1', 'Truck', true, FeatureType.FEATURE);
  const engine = new Feature('F2', 'Engine', true, FeatureType.FEATURE);
  const tires = new Feature('F3', 'Tires', true, FeatureType.FEATURE);
  truck.addChild(engine);
  truck.addChild(tires);

  const featureModel = new FeatureModel('M', 'Truck', truck);
  featureModel.addConstraint(new Constraint('C1', new ImpliesTerm(new FeatureTerm(truck), new FeatureTerm(engine))));
  featureModel.addConstraint(new Constraint('C2', new ImpliesTerm(new FeatureTerm(truck), new FeatureTerm(tires))));

  const clonedFeatureModel = featureModel.clone();

  test('should have a different id', () => {
    assert.notEqual(featureModel.getId(), clonedFeatureModel.getId());
  });

  test('should have same root feature id', () => {
    assert.strictEqual(featureModel.getRoot().getId(), clonedFeatureModel.getRoot().getId());
  });

  test('should have a different object as root feature', () => {
    assert.notEqual(featureModel.getRoot(), clonedFeatureModel.getRoot());
  });

  test('should have same constraint id', () => {
    assert.strictEqual(featureModel.getConstraints()[0].getId(), clonedFeatureModel.getConstraints()[0].getId());
    assert.strictEqual(featureModel.getConstraints()[1].getId(), clonedFeatureModel.getConstraints()[1].getId());
  });

  test('should have a different object as constraint term objects', () => {
    assert.notEqual(featureModel.getConstraints()[0].getTerm(), clonedFeatureModel.getConstraints()[0].getTerm());
    assert.notEqual(featureModel.getConstraints()[1].getTerm(), clonedFeatureModel.getConstraints()[1].getTerm());
  });

  test('should have same constraint term operand ids', () => {
    assert.strictEqual(featureModel.getConstraints()[0].getTerm().getLeftOperand().getId(), clonedFeatureModel.getConstraints()[0].getTerm().getLeftOperand().getId());
    assert.strictEqual(featureModel.getConstraints()[1].getTerm().getLeftOperand().getId(), clonedFeatureModel.getConstraints()[1].getTerm().getLeftOperand().getId());
  });

  test('should have same constraint SPASS formula', () => {
    assert.strictEqual(featureModel.getConstraints()[0].getTerm().toSPASS(), clonedFeatureModel.getConstraints()[0].getTerm().toSPASS());
    assert.strictEqual(featureModel.getConstraints()[1].getTerm().toSPASS(), clonedFeatureModel.getConstraints()[1].getTerm().toSPASS());
  });

  test('should have same constraint string representation', () => {
    assert.strictEqual(featureModel.getConstraints()[0].toString(), clonedFeatureModel.getConstraints()[0].toString());
    assert.strictEqual(featureModel.getConstraints()[1].toString(), clonedFeatureModel.getConstraints()[1].toString());
  });

  test('should have same SPASS formula', () => {
    assert.strictEqual(featureModel.getFormula(FormulaField.SPASS), clonedFeatureModel.getFormula(FormulaField.SPASS));
  });
});

suite('FeatureModel.getDistinctFeatureName()', () => {
  const a2 = new Feature('2', 'A');
  const x6 = new Feature('6', 'X');
  a2.addChild(x6);

  const b3 = new Feature('3', 'B');
  const x7 = new Feature('7', 'X');
  b3.addChild(x7);

  const a4 = new Feature('4', 'A');
  const x8 = new Feature('8', 'X');
  const y9 = new Feature('9', 'Y');
  a4.addChild(x8);
  a4.addChild(y9);

  const c5 = new Feature('5', 'C');
  const x10 = new Feature('10', 'X');
  c5.addChild(x10);

  const r1 = new Feature('1', 'R');
  r1.addChild(a2);
  r1.addChild(b3);
  r1.addChild(a4);
  r1.addChild(c5);

  const model = new FeatureModel(Common.generateUniqueID(), modelName, r1);

  test('should return the name for unique names', () => {
    assert.strictEqual(model.getDistinctFeatureName(r1), 'R');
    assert.strictEqual(model.getDistinctFeatureName(b3), 'B');
    assert.strictEqual(model.getDistinctFeatureName(c5), 'C');
    assert.strictEqual(model.getDistinctFeatureName(y9), 'Y');
  });

  test('should return the path if name is not unique but path is', () => {
    assert.strictEqual(model.getDistinctFeatureName(x7), 'R\\B\\X');
    assert.strictEqual(model.getDistinctFeatureName(x10), 'R\\C\\X');
  });

  test('should return the path with an added sequential number if even the path is not unique', () => {
    assert.strictEqual(model.getDistinctFeatureName(a2), 'R\\A (1)');
    assert.strictEqual(model.getDistinctFeatureName(a4), 'R\\A (2)');
    assert.strictEqual(model.getDistinctFeatureName(x6), 'R\\A\\X (1)');
    assert.strictEqual(model.getDistinctFeatureName(x8), 'R\\A\\X (2)');
  });
});
