const assert = require('assert');

const Utils = require('../../Utils');
const generateUniqueId = require('../../src/Common').generateUniqueID;
const Constraint = require('../../src/model/Constraint');
const ConstraintType = require('../../src/model/ConstraintType');
const Feature = require('../../src/model/Feature');
const FeatureType = require('../../src/model/FeatureType');
const AndTerm = require('../../src/model/term/AndTerm');
const ExcludesTerm = require('../../src/model/term/ExcludesTerm');
const FeatureTerm = require('../../src/model/term/FeatureTerm');
const ImpliesTerm = require('../../src/model/term/ImpliesTerm');

suite('new Constraint()', () => {
  test('should not allow creation of constraint with invalid characters in ID', () => {
    assert.throws(() => {
      new Constraint('te"st', new FeatureTerm(new Feature(generateUniqueId(), generateUniqueId()))); // eslint-disable-line no-new
    });
    assert.throws(() => {
      new Constraint('<img src="https://upload.wikimedia.org/wikipedia/commons/f/fb/718smiley.svg" alt="Smiley face" onload="alert("This might be vulnerable somehow");">', new FeatureTerm(new Feature(generateUniqueId(), generateUniqueId()))); // eslint-disable-line no-new
    });
  });
});

suite('Constraint.getId()', () => {
  const constraint1Id = '1';
  const constraint2Id = '2';

  const constraint1 = new Constraint(constraint1Id, new FeatureTerm(new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.FEATURE)));
  const constraint2 = new Constraint(constraint2Id, new FeatureTerm(new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.FEATURE)));

  test('should return the id of constraint1', () => {
    assert.strictEqual(constraint1.getId(), constraint1Id);
  });

  test('should return the id of constraint2', () => {
    assert.strictEqual(constraint2.getId(), constraint2Id);
  });
});

suite('Constraint.getTerm()', () => {
  const term1 = new FeatureTerm(new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.FEATURE));
  const term2 = new FeatureTerm(new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.FEATURE));

  const constraint1 = new Constraint(generateUniqueId(), term1);
  const constraint2 = new Constraint(generateUniqueId(), term2);

  test('should return the term of constraint1', () => {
    assert.strictEqual(constraint1.getTerm(), term1);
  });

  test('should return the term of constraint2', () => {
    assert.strictEqual(constraint2.getTerm(), term2);
  });
});

suite('Constraint.getType()', () => {
  const featureTerm1 = new FeatureTerm(new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.FEATURE));
  const featureTerm2 = new FeatureTerm(new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.FEATURE));
  const featureTerm3 = new FeatureTerm(new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.FEATURE));

  test('should return ConstraintType.EXCLUSION', () => {
    assert.strictEqual(new Constraint(generateUniqueId(), new ExcludesTerm(featureTerm1, featureTerm2)).getType(), ConstraintType.EXCLUSION);
  });

  test('should not return ConstraintType.EXCLUSION', () => {
    assert.notStrictEqual(new Constraint(generateUniqueId(), new ImpliesTerm(featureTerm1, featureTerm2)).getType(), ConstraintType.EXCLUSION);
    assert.notStrictEqual(new Constraint(generateUniqueId(), new ExcludesTerm(featureTerm1, new ExcludesTerm(featureTerm2, featureTerm3))).getType(), ConstraintType.EXCLUSION);
    assert.notStrictEqual(new Constraint(generateUniqueId(), new AndTerm([featureTerm1, featureTerm2])).getType(), ConstraintType.EXCLUSION);
  });

  test('should return ConstraintType.IMPLICATION', () => {
    assert.strictEqual(new Constraint(generateUniqueId(), new ImpliesTerm(featureTerm1, featureTerm2)).getType(), ConstraintType.IMPLICATION);
  });

  test('should not return ConstraintType.IMPLICATION', () => {
    assert.notStrictEqual(new Constraint(generateUniqueId(), new ExcludesTerm(featureTerm1, featureTerm2)).getType(), ConstraintType.IMPLICATION);
    assert.notStrictEqual(new Constraint(generateUniqueId(), new ImpliesTerm(featureTerm1, new ImpliesTerm(featureTerm2, featureTerm3))).getType(), ConstraintType.IMPLICATION);
    assert.notStrictEqual(new Constraint(generateUniqueId(), new AndTerm([featureTerm1, featureTerm2])).getType(), ConstraintType.IMPLICATION);
  });

  test('should return ConstraintType.ADVANCED', () => {
    assert.strictEqual(new Constraint(generateUniqueId(), new AndTerm([featureTerm1, featureTerm2])).getType(), ConstraintType.ADVANCED);
    assert.strictEqual(new Constraint(generateUniqueId(), new ExcludesTerm(featureTerm1, new ExcludesTerm(featureTerm2, featureTerm3))).getType(), ConstraintType.ADVANCED);
    assert.strictEqual(new Constraint(generateUniqueId(), new ImpliesTerm(featureTerm1, new ImpliesTerm(featureTerm2, featureTerm3))).getType(), ConstraintType.ADVANCED);
  });

  test('should not return ConstraintType.ADVANCED', () => {
    assert.notStrictEqual(new Constraint(generateUniqueId(), new ExcludesTerm(featureTerm1, featureTerm2)).getType(), ConstraintType.ADVANCED);
    assert.notStrictEqual(new Constraint(generateUniqueId(), new ImpliesTerm(featureTerm1, featureTerm2)).getType(), ConstraintType.ADVANCED);
  });
});

suite('Constraint.isSimpleConstraint()', () => {
  const featureTerm1 = new FeatureTerm(new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.FEATURE));
  const featureTerm2 = new FeatureTerm(new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.FEATURE));
  const featureTerm3 = new FeatureTerm(new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.FEATURE));

  test('should return true', () => {
    assert.ok(new Constraint(generateUniqueId(), new ExcludesTerm(featureTerm1, featureTerm2)).isSimpleConstraint());
    assert.ok(new Constraint(generateUniqueId(), new ImpliesTerm(featureTerm1, featureTerm2)).isSimpleConstraint());
  });

  test('should return false', () => {
    assert.strictEqual(new Constraint(generateUniqueId(), new AndTerm([featureTerm1, featureTerm2])).isSimpleConstraint(), false);
    assert.strictEqual(new Constraint(generateUniqueId(), new ExcludesTerm(featureTerm1, new ExcludesTerm(featureTerm2, featureTerm3))).isSimpleConstraint(), false);
    assert.strictEqual(new Constraint(generateUniqueId(), new ImpliesTerm(featureTerm1, new ImpliesTerm(featureTerm2, featureTerm3))).isSimpleConstraint(), false);
  });
});

suite('Constraint.isInvalidSimpleConstraint()', () => {
  const featureTerm1 = new FeatureTerm(new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.FEATURE));
  const featureTerm2 = new FeatureTerm(new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.FEATURE));

  test('should return true', () => {
    assert.ok(new Constraint(generateUniqueId(), new ExcludesTerm(featureTerm1, featureTerm1)).isInvalidSimpleConstraint());
    assert.ok(new Constraint(generateUniqueId(), new ImpliesTerm(featureTerm1, featureTerm1)).isInvalidSimpleConstraint());
  });

  test('should return false', () => {
    assert.strictEqual(new Constraint(generateUniqueId(), new ExcludesTerm(featureTerm1, featureTerm2)).isInvalidSimpleConstraint(), false);
    assert.strictEqual(new Constraint(generateUniqueId(), new ImpliesTerm(featureTerm1, featureTerm2)).isInvalidSimpleConstraint(), false);
  });
});

suite('Constraint.getFeatures()', () => {
  const featureTerm1 = new FeatureTerm(new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.FEATURE));
  const featureTerm2 = new FeatureTerm(new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.FEATURE));
  const featureTerm3 = new FeatureTerm(new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.FEATURE));

  test('should return correct feature sets', () => {
    Utils.assertEqualIdSet(new Constraint(generateUniqueId(), new ExcludesTerm(featureTerm1, featureTerm2)).getFeatures(), [featureTerm1.getFeature().getId(), featureTerm2.getFeature().getId()]);
    Utils.assertEqualIdSet(new Constraint(generateUniqueId(), new ImpliesTerm(featureTerm1, featureTerm2)).getFeatures(), [featureTerm1.getFeature().getId(), featureTerm2.getFeature().getId()]);
    Utils.assertEqualIdSet(new Constraint(generateUniqueId(), new AndTerm([featureTerm1, featureTerm2])).getFeatures(), [featureTerm1.getFeature().getId(), featureTerm2.getFeature().getId()]);
    Utils.assertEqualIdSet(new Constraint(generateUniqueId(), new ExcludesTerm(featureTerm1, new ExcludesTerm(featureTerm2, featureTerm3))).getFeatures(), [featureTerm1.getFeature().getId(), featureTerm2.getFeature().getId(), featureTerm3.getFeature().getId()]);
    Utils.assertEqualIdSet(new Constraint(generateUniqueId(), new ImpliesTerm(featureTerm1, new ImpliesTerm(featureTerm2, featureTerm3))).getFeatures(), [featureTerm1.getFeature().getId(), featureTerm2.getFeature().getId(), featureTerm3.getFeature().getId()]);
  });
});
