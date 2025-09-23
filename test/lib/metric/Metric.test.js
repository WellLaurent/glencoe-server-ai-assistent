const { suite, test } = require('node:test');
const assert = require('node:assert');

const glencoe = require('../../../src/lib/glencoe-lib');
const AndTerm = glencoe.AndTerm;
const AverageNumberOfChildren = glencoe.AverageNumberOfChildren;
const Constraint = glencoe.Constraint;
const ExcludesTerm = glencoe.ExcludesTerm;
const Feature = glencoe.Feature;
const FeatureModel = glencoe.FeatureModel;
const FeatureTerm = glencoe.FeatureTerm;
const FeatureType = glencoe.FeatureType;
const generateUniqueId = glencoe.Common.generateUniqueID;
const Height = glencoe.Height;
const ImpliesTerm = glencoe.ImpliesTerm;
const MaximalNumberOfChildren = glencoe.MaximalNumberOfChildren;
const NumberOfAdvancedConstraints = glencoe.NumberOfAdvancedConstraints;
const NumberOfConstraints = glencoe.NumberOfConstraints;
const NumberOfFeatures = glencoe.NumberOfFeatures;
const NumberOfOptionalFeatures = glencoe.NumberOfOptionalFeatures;
const NumberOfSimpleConstraints = glencoe.NumberOfSimpleConstraints;
const OrTerm = glencoe.OrTerm;

suite('Height', () => {
  test('should return correct height values', () => {
    const model = new FeatureModel(generateUniqueId(), generateUniqueId(), new Feature(generateUniqueId(), generateUniqueId()));

    const metric = new Height();
    metric.setModel(model);
    assert.strictEqual(metric.getValue(), 0);

    const child1 = new Feature(generateUniqueId(), generateUniqueId());
    model.getRoot().addChild(child1);
    assert.strictEqual(metric.getValue(), 1);

    const child2 = new Feature(generateUniqueId(), generateUniqueId());
    child1.addChild(child2);
    assert.strictEqual(metric.getValue(), 2);

    const child3 = new Feature(generateUniqueId(), generateUniqueId());
    model.getRoot().addChild(child3);
    assert.strictEqual(metric.getValue(), 2);
  });
});

suite('AverageNumberOfChildren', () => {
  const root = new Feature(generateUniqueId(), generateUniqueId(), true, FeatureType.FEATURE);
  const model = new FeatureModel(generateUniqueId(), generateUniqueId(), root);

  test('should return correct average number of children', () => {
    const metric = new AverageNumberOfChildren();
    metric.setModel(model);
    assert.strictEqual(metric.getValue(), 0);
  });
});

suite('MaximalNumberOfChildren', () => {
  const NUM_CHILDREN = 10;

  const root = new Feature(generateUniqueId(), generateUniqueId(), true, FeatureType.FEATURE);
  for (let i = 0; i < NUM_CHILDREN; i++) {
    root.addChild(new Feature(generateUniqueId(), generateUniqueId(), true, FeatureType.FEATURE));
  }
  const model = new FeatureModel(generateUniqueId(), generateUniqueId(), root);

  test('should return correct maximal number of children', () => {
    const metric = new MaximalNumberOfChildren();
    metric.setModel(model);
    assert.strictEqual(metric.getValue(), NUM_CHILDREN);
  });
});

suite('NumberOfConstraints', () => {
  const root = new Feature(generateUniqueId(), generateUniqueId(), true, FeatureType.FEATURE);
  for (let i = 0; i <= 16; i++) {
    root.addChild(new Feature(generateUniqueId(), generateUniqueId(), true, FeatureType.FEATURE));
  }
  const model = new FeatureModel(generateUniqueId(), generateUniqueId(), root);

  model.addConstraint(new Constraint(generateUniqueId(), new ExcludesTerm(new FeatureTerm(root.getChild(1)), new FeatureTerm(root.getChild(2)))));

  model.addConstraint(new Constraint(generateUniqueId(), new ExcludesTerm(new FeatureTerm(root.getChild(3)), new FeatureTerm(root.getChild(4)))));
  model.addConstraint(new Constraint(generateUniqueId(), new ExcludesTerm(new FeatureTerm(root.getChild(4)), new FeatureTerm(root.getChild(5)))));
  model.addConstraint(new Constraint(generateUniqueId(), new ExcludesTerm(new FeatureTerm(root.getChild(5)), new FeatureTerm(root.getChild(6)))));

  model.addConstraint(new Constraint(generateUniqueId(), new ExcludesTerm(new FeatureTerm(root.getChild(7)), new FeatureTerm(root.getChild(8)))));
  model.addConstraint(new Constraint(generateUniqueId(), new ImpliesTerm(new FeatureTerm(root.getChild(8)), new FeatureTerm(root.getChild(9)))));
  model.addConstraint(new Constraint(generateUniqueId(), new ImpliesTerm(new FeatureTerm(root.getChild(10)), new FeatureTerm(root.getChild(9)))));

  model.addConstraint(new Constraint(generateUniqueId(), new ExcludesTerm(new FeatureTerm(root.getChild(11)), new FeatureTerm(root.getChild(12)))));
  model.addConstraint(new Constraint(generateUniqueId(), new AndTerm([new FeatureTerm(root.getChild(12)), new FeatureTerm(root.getChild(13))])));
  model.addConstraint(new Constraint(generateUniqueId(), new ImpliesTerm(new FeatureTerm(root.getChild(14)), new OrTerm([new FeatureTerm(root.getChild(13)), new FeatureTerm(root.getChild(15))]))));
  model.addConstraint(new Constraint(generateUniqueId(), new ImpliesTerm(new FeatureTerm(root.getChild(15)), new FeatureTerm(root.getChild(16)))));

  test('should return correct number of constraints', () => {
    const metric = new NumberOfConstraints();
    metric.setModel(model);
    assert.strictEqual(metric.getValue(), 11);
  });

  test('should return correct number of simple constraints', () => {
    const metric = new NumberOfSimpleConstraints();
    metric.setModel(model);
    assert.strictEqual(metric.getValue(), 9);
  });

  test('should return correct number of advanced constraints', () => {
    const metric = new NumberOfAdvancedConstraints();
    metric.setModel(model);
    assert.strictEqual(metric.getValue(), 2);
  });
});

suite('NumberOfFeatures', () => {
  const NUM_CHILDREN = 10;

  const root = new Feature(generateUniqueId(), generateUniqueId(), true, FeatureType.FEATURE);
  for (let i = 0; i < NUM_CHILDREN; i++) {
    root.addChild(new Feature(i.toString(), i.toString(), i % 2 === 0, FeatureType.FEATURE));
  }
  const model = new FeatureModel(generateUniqueId(), generateUniqueId(), root);

  test('should return correct number of features', () => {
    const metric = new NumberOfFeatures();
    metric.setModel(model);
    assert.strictEqual(metric.getValue(), 1 + NUM_CHILDREN);
  });

  test('should return correct number of optional features', () => {
    const metric = new NumberOfOptionalFeatures();
    metric.setModel(model);
    assert.strictEqual(metric.getValue(), NUM_CHILDREN / 2);
  });
});
