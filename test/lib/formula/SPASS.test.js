const assert = require('assert');

const generateUniqueId = require('../../src/Common').generateUniqueID;
const SPASS = require('../../src/formula/SPASS');
const Feature = require('../../src/model/Feature');
const FeatureModel = require('../../src/model/FeatureModel');
const FeatureType = require('../../src/model/FeatureType');
const FeatureTerm = require('../../src/model/term/FeatureTerm');
const ExcludesTerm = require('../../src/model/term/ExcludesTerm');
const Constraint = require('../../src/model/Constraint');

suite('SPASS.toString()', () => {
  test('should return the SPASS problem of the feature model', () => {
    const featureA = new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.FEATURE);
    const featureB = new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.OR);
    const featureC = new Feature(generateUniqueId(), generateUniqueId(), true, FeatureType.XOR);
    const featureE = new Feature(generateUniqueId(), generateUniqueId(), false, FeatureType.FEATURE);
    const featureB1 = new Feature(generateUniqueId(), generateUniqueId(), true, FeatureType.FEATURE);
    const featureB2 = new Feature(generateUniqueId(), generateUniqueId(), true, FeatureType.FEATURE);
    const featureC1 = new Feature(generateUniqueId(), generateUniqueId(), true, FeatureType.FEATURE);
    const featureC2 = new Feature(generateUniqueId(), generateUniqueId(), true, FeatureType.FEATURE);

    featureA.addChild(featureB);
    featureA.addChild(featureC);
    featureA.addChild(featureE);
    featureB.addChild(featureB1);
    featureB.addChild(featureB2);
    featureC.addChild(featureC1);
    featureC.addChild(featureC2);

    const model = new FeatureModel(generateUniqueId(), generateUniqueId(), featureA);
    model.addConstraint(new Constraint(generateUniqueId(), new ExcludesTerm(new FeatureTerm(featureC), new FeatureTerm(featureB1))));

    const spass = new SPASS(model);

    assert.strictEqual(spass.toString(), 'begin_problem(FEATURE_MODEL).\nlist_of_descriptions.\nname({**}).\nauthor({**}).\nstatus(unknown).\ndescription({**}).\nend_of_list.\nlist_of_symbols.\npredicates[(1,0),(2,0),(3,0),(4,0),(5,0),(6,0),(7,0),(8,0)].\nend_of_list.\nlist_of_formulae(axioms).\nformula(and(1,equiv(2,1),implies(3,1),equiv(4,1),implies(5,2),implies(6,2),implies(2,or(5,6)),implies(7,3),implies(8,3),implies(3,or(7,8)),implies(7,not(8)),implies(8,not(7)),not(and(3,5)))).\nend_of_list.\nend_problem.\n');
  });
});
