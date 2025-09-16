const Utils = require('../../Utils');
const generateUniqueId = require('../../src/Common').generateUniqueID;
const TransitiveClosures = require('../../src/constraints/TransitiveClosures');
const Constraint = require('../../src/model/Constraint');
const Feature = require('../../src/model/Feature');
const FeatureModel = require('../../src/model/FeatureModel');
const FeatureType = require('../../src/model/FeatureType');
const AndTerm = require('../../src/model/term/AndTerm');
const ExcludesTerm = require('../../src/model/term/ExcludesTerm');
const FeatureTerm = require('../../src/model/term/FeatureTerm');
const ImpliesTerm = require('../../src/model/term/ImpliesTerm');
const OrTerm = require('../../src/model/term/OrTerm');

const root = new Feature(generateUniqueId(), generateUniqueId(), true, FeatureType.FEATURE);
for (let i = 0; i <= 17; i++) {
  root.addChild(new Feature(i.toString(), i.toString(), true, FeatureType.FEATURE));
}
const model = new FeatureModel(generateUniqueId(), generateUniqueId(), root);

model.addConstraint(new Constraint('0', new ExcludesTerm(new FeatureTerm(root.getChild(1)), new FeatureTerm(root.getChild(2)))));

model.addConstraint(new Constraint('1', new ExcludesTerm(new FeatureTerm(root.getChild(3)), new FeatureTerm(root.getChild(4)))));
model.addConstraint(new Constraint('2', new ExcludesTerm(new FeatureTerm(root.getChild(4)), new FeatureTerm(root.getChild(5)))));
model.addConstraint(new Constraint('3', new ExcludesTerm(new FeatureTerm(root.getChild(5)), new FeatureTerm(root.getChild(6)))));

model.addConstraint(new Constraint('4', new ExcludesTerm(new FeatureTerm(root.getChild(7)), new FeatureTerm(root.getChild(8)))));
model.addConstraint(new Constraint('5', new ImpliesTerm(new FeatureTerm(root.getChild(8)), new FeatureTerm(root.getChild(9)))));
model.addConstraint(new Constraint('6', new ImpliesTerm(new FeatureTerm(root.getChild(10)), new FeatureTerm(root.getChild(9)))));

model.addConstraint(new Constraint('7', new ExcludesTerm(new FeatureTerm(root.getChild(11)), new FeatureTerm(root.getChild(12)))));
model.addConstraint(new Constraint('8', new AndTerm([new FeatureTerm(root.getChild(12)), new FeatureTerm(root.getChild(13))])));
model.addConstraint(new Constraint('9', new ImpliesTerm(new FeatureTerm(root.getChild(14)), new OrTerm([new FeatureTerm(root.getChild(13)), new FeatureTerm(root.getChild(15))]))));
model.addConstraint(new Constraint('10', new ImpliesTerm(new FeatureTerm(root.getChild(15)), new FeatureTerm(root.getChild(16)))));

const transitiveClosures = new TransitiveClosures(model);

suite('TransitiveClosures.getConstraints()', () => {
  test('should return involved constraints', () => {
    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('0')), []);
    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('1')), ['0']);
    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('2')), ['0']);
    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('3')), ['1', '2', '3']);
    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('4')), ['1', '2', '3']);
    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('5')), ['1', '2', '3']);
    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('6')), ['1', '2', '3']);
    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('7')), ['4', '5', '6']);
    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('8')), ['4', '5', '6']);
    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('9')), ['4', '5', '6']);
    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('10')), ['4', '5', '6']);
    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('11')), ['7', '8', '9', '10']);
    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('12')), ['7', '8', '9', '10']);
    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('13')), ['7', '8', '9', '10']);
    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('14')), ['7', '8', '9', '10']);
    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('15')), ['7', '8', '9', '10']);
    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('16')), ['7', '8', '9', '10']);
  });
});

suite('TransitiveClosures.getFeatures()', () => {
  test('should return correct closure for feature without constraints', () => {
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('0')), ['0']);
  });

  test('should return correct closure for feature with one non-transitive constraint', () => {
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('1')), ['1', '2']);
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('2')), ['1', '2']);
  });

  test('should return correct closure for feature with transitive constraints', () => {
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('3')), ['3', '4', '5', '6']);
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('4')), ['3', '4', '5', '6']);
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('5')), ['3', '4', '5', '6']);
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('6')), ['3', '4', '5', '6']);
  });

  test('should return correct closure for feature with mixed-type transitive simple constraints', () => {
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('7')), ['7', '8', '9', '10']);
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('8')), ['7', '8', '9', '10']);
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('9')), ['7', '8', '9', '10']);
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('10')), ['7', '8', '9', '10']);
  });

  test('should return correct closure for feature with mixed-type transitive simple and advanced constraints', () => {
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('11')), ['11', '12', '13', '14', '15', '16']);
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('12')), ['11', '12', '13', '14', '15', '16']);
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('13')), ['11', '12', '13', '14', '15', '16']);
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('14')), ['11', '12', '13', '14', '15', '16']);
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('15')), ['11', '12', '13', '14', '15', '16']);
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('16')), ['11', '12', '13', '14', '15', '16']);
  });
});

suite('TransitiveClosures._buildTransitiveClosures()', () => {
  test('should be updated on feature model changes', () => {
    model.addConstraint(new Constraint('11', new ExcludesTerm(new FeatureTerm(root.getChild(0)), new FeatureTerm(root.getChild(17)))));

    Utils.assertEqualIdSet(transitiveClosures.getConstraints(model.getFeature('17')), ['11']);
    Utils.assertEqualIdSet(transitiveClosures.getFeatures(model.getFeature('0')), ['0', '17']);
  });
});
