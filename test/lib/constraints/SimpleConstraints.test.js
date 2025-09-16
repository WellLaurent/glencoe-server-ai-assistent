const Utils = require('../../Utils');
const generateUniqueId = require('../../src/Common').generateUniqueID;
const SimpleConstraints = require('../../src/constraints/SimpleConstraints');
const Constraint = require('../../src/model/Constraint');
const Feature = require('../../src/model/Feature');
const FeatureModel = require('../../src/model/FeatureModel');
const FeatureType = require('../../src/model/FeatureType');
const ExcludesTerm = require('../../src/model/term/ExcludesTerm');
const FeatureTerm = require('../../src/model/term/FeatureTerm');
const ImpliesTerm = require('../../src/model/term/ImpliesTerm');

const root = new Feature(generateUniqueId(), generateUniqueId(), true, FeatureType.FEATURE);
for (let i = 0; i <= 14; i++) {
  root.addChild(new Feature(i.toString(), i.toString(), true, FeatureType.FEATURE));
}
const model = new FeatureModel(generateUniqueId(), generateUniqueId(), root);

model.addConstraint(new Constraint(generateUniqueId(), new ExcludesTerm(new FeatureTerm(root.getChild(0)), new FeatureTerm(root.getChild(1)))));
model.addConstraint(new Constraint(generateUniqueId(), new ExcludesTerm(new FeatureTerm(root.getChild(2)), new FeatureTerm(root.getChild(3)))));

model.addConstraint(new Constraint(generateUniqueId(), new ExcludesTerm(new FeatureTerm(root.getChild(4)), new FeatureTerm(root.getChild(5)))));
model.addConstraint(new Constraint(generateUniqueId(), new ExcludesTerm(new FeatureTerm(root.getChild(4)), new FeatureTerm(root.getChild(6)))));

model.addConstraint(new Constraint(generateUniqueId(), new ImpliesTerm(new FeatureTerm(root.getChild(7)), new FeatureTerm(root.getChild(8)))));

model.addConstraint(new Constraint(generateUniqueId(), new ImpliesTerm(new FeatureTerm(root.getChild(9)), new FeatureTerm(root.getChild(10)))));
model.addConstraint(new Constraint(generateUniqueId(), new ImpliesTerm(new FeatureTerm(root.getChild(9)), new FeatureTerm(root.getChild(11)))));

model.addConstraint(new Constraint(generateUniqueId(), new ImpliesTerm(new FeatureTerm(root.getChild(12)), new FeatureTerm(root.getChild(14)))));
model.addConstraint(new Constraint(generateUniqueId(), new ImpliesTerm(new FeatureTerm(root.getChild(13)), new FeatureTerm(root.getChild(14)))));

const simpleConstraints = new SimpleConstraints(model);

suite('SimpleConstraints.getExcludedFeatures()', () => {
  test('should return right excluded feature', () => {
    Utils.assertEqualIdSet(simpleConstraints.getExcludedFeatures(model.getFeature('0')), ['1']);
  });

  test('should return left excluded feature', () => {
    Utils.assertEqualIdSet(simpleConstraints.getExcludedFeatures(model.getFeature('3')), ['2']);
  });

  test('should return all excluded features', () => {
    Utils.assertEqualIdSet(simpleConstraints.getExcludedFeatures(model.getFeature('4')), ['5', '6']);
  });
});

suite('SimpleConstraints.getImpliedFeatures()', () => {
  test('should return implied feature', () => {
    Utils.assertEqualIdSet(simpleConstraints.getImpliedFeatures(model.getFeature('7')), ['8']);
  });

  test('should return all implied features', () => {
    Utils.assertEqualIdSet(simpleConstraints.getImpliedFeatures(model.getFeature('9')), ['10', '11']);
  });
});

suite('SimpleConstraints.getImplyingFeatures()', () => {
  test('should return implying feature', () => {
    Utils.assertEqualIdSet(simpleConstraints.getImplyingFeatures(model.getFeature('8')), ['7']);
  });

  test('should return all implying features', () => {
    Utils.assertEqualIdSet(simpleConstraints.getImplyingFeatures(model.getFeature('14')), ['12', '13']);
  });
});

suite('SimpleConstraints._processFeatureModel()', () => {
  test('should be updated on feature model changes', () => {
    model.addConstraint(new Constraint(generateUniqueId(), new ExcludesTerm(new FeatureTerm(root.getChild(0)), new FeatureTerm(root.getChild(14)))));

    Utils.assertEqualIdSet(simpleConstraints.getExcludedFeatures(model.getFeature('0')), ['1', '14']);
  });
});
