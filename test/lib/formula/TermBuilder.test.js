const assert = require('assert');

const generateUniqueId = require('../../src/Common').generateUniqueID;

const AndTerm = require('../../src/model/term/AndTerm');
const Constraint = require('../../src/model/Constraint');
const ExcludesTerm = require('../../src/model/term/ExcludesTerm');
const Feature = require('../../src/model/Feature');
const FeatureModel = require('../../src/model/FeatureModel');
const FeatureTerm = require('../../src/model/term/FeatureTerm');
const FeatureType = require('../../src/model/FeatureType');
const ImpliesTerm = require('../../src/model/term/ImpliesTerm');
const OrTerm = require('../../src/model/term/OrTerm');
const TermBuilder = require('../../src/formula/TermBuilder');
const XorTerm = require('../../src/model/term/XorTerm');

suite('TermBuilder._createTerm()', () => {
  suite('root feature only', () => {
    test('should return an atomic term, not an AND term', () => {
      const featureA = new Feature('A', 'A');
      const model = new FeatureModel(generateUniqueId(), 'A', featureA);
      const termBuilder = new TermBuilder(model);

      assert.strictEqual(termBuilder.getTerm().toSPASS(), '"A"');
    });
  });

  suite('optional parent-child relation', () => {
    test('should return a implication', () => {
      const featureA = new Feature('A', 'A', false);
      const featureB = new Feature('B', 'B', true);

      featureA.addChild(featureB);

      const model = new FeatureModel(generateUniqueId(), 'A', featureA);

      const termBuilder = new TermBuilder(model);

      assert.strictEqual(termBuilder.getTerm().toSPASS(), 'and("A",implies("B","A"))');
    });
  });

  suite('mandatory parent-child relation', () => {
    test('should return a equivalence', () => {
      const featureA = new Feature('A', 'A', false);
      const featureB = new Feature('B', 'B', false);

      featureA.addChild(featureB);

      const model = new FeatureModel(generateUniqueId(), 'A', featureA);

      const termBuilder = new TermBuilder(model);

      assert.strictEqual(termBuilder.getTerm().toSPASS(), 'and("A",equiv("B","A"))');
    });
  });

  suite('OR group with three children', () => {
    test('should return correct term', () => {
      const featureA = new Feature('A', 'A', false, FeatureType.OR);
      const featureB1 = new Feature('B1', 'B1', true);
      const featureB2 = new Feature('B2', 'B2', true);
      const featureB3 = new Feature('B3', 'B3', true);

      featureA.addChild(featureB1);
      featureA.addChild(featureB2);
      featureA.addChild(featureB3);

      const model = new FeatureModel(generateUniqueId(), 'A', featureA);

      const termBuilder = new TermBuilder(model);

      assert.strictEqual(termBuilder.getTerm().toSPASS(), 'and("A",implies("B1","A"),implies("B2","A"),implies("B3","A"),implies("A",or("B1","B2","B3")))');
    });
  });

  suite('OR group with one child', () => {
    test('should return correct term', () => {
      const featureA = new Feature('A', 'A', false, FeatureType.OR);
      const featureB1 = new Feature('B1', 'B1', true);

      featureA.addChild(featureB1);

      const model = new FeatureModel(generateUniqueId(), 'A', featureA);

      const termBuilder = new TermBuilder(model);

      assert.strictEqual(termBuilder.getTerm().toSPASS(), 'and("A",implies("B1","A"),implies("A","B1"))');
    });
  });

  suite('OR group with one mandatory child', () => {
    test('should return correct term', () => {
      const featureA = new Feature('A', 'A', false, FeatureType.OR);
      const featureB1 = new Feature('B1', 'B1', false);
      const featureB2 = new Feature('B2', 'B2', true);
      const featureB3 = new Feature('B3', 'B3', true);

      featureA.addChild(featureB1);
      featureA.addChild(featureB2);
      featureA.addChild(featureB3);

      const model = new FeatureModel(generateUniqueId(), 'A', featureA);

      const termBuilder = new TermBuilder(model);

      assert.strictEqual(termBuilder.getTerm().toSPASS(), 'and("A",equiv("B1","A"),implies("B2","A"),implies("B3","A"),implies("A",or("B1","B2","B3")))');
    });
  });

  suite('OR group with two mandatory children', () => {
    test('should return correct term', () => {
      const featureA = new Feature('A', 'A', false, FeatureType.OR);
      const featureB1 = new Feature('B1', 'B1', false);
      const featureB2 = new Feature('B2', 'B2', false);
      const featureB3 = new Feature('B3', 'B3', true);

      featureA.addChild(featureB1);
      featureA.addChild(featureB2);
      featureA.addChild(featureB3);

      const model = new FeatureModel(generateUniqueId(), 'A', featureA);

      const termBuilder = new TermBuilder(model);

      assert.strictEqual(termBuilder.getTerm().toSPASS(), 'and("A",equiv("B1","A"),equiv("B2","A"),implies("B3","A"),implies("A",or("B1","B2","B3")))');
    });
  });

  suite('XOR group with three children', () => {
    test('should return correct term', () => {
      const featureA = new Feature('A', 'A', false, FeatureType.XOR);
      const featureB1 = new Feature('B1', 'B1', true);
      const featureB2 = new Feature('B2', 'B2', true);
      const featureB3 = new Feature('B3', 'B3', true);

      featureA.addChild(featureB1);
      featureA.addChild(featureB2);
      featureA.addChild(featureB3);

      const model = new FeatureModel(generateUniqueId(), 'A', featureA);

      const termBuilder = new TermBuilder(model);

      assert.strictEqual(termBuilder.getTerm().toSPASS(), 'and("A",implies("B1","A"),implies("B2","A"),implies("B3","A"),implies("A",or("B1","B2","B3")),implies("B1",and(not("B2"),not("B3"))),implies("B2",and(not("B1"),not("B3"))),implies("B3",and(not("B1"),not("B2"))))');
    });
  });

  suite('XOR group with one child', () => {
    test('should resolve AND with one operand', () => {
      const featureA = new Feature('A', 'A', false, FeatureType.XOR);
      const featureB1 = new Feature('B1', 'B1', true);

      featureA.addChild(featureB1);

      const model = new FeatureModel(generateUniqueId(), 'A', featureA);

      const termBuilder = new TermBuilder(model);

      assert.strictEqual(termBuilder.getTerm().toSPASS(), 'and("A",implies("B1","A"),implies("A","B1"))');
    });
  });

  suite('XOR group with one mandatory child', () => {
    test('should return correct term', () => {
      const featureA = new Feature('A', 'A', false, FeatureType.XOR);
      const featureB1 = new Feature('B1', 'B1', false);
      const featureB2 = new Feature('B2', 'B2', true);
      const featureB3 = new Feature('B3', 'B3', true);

      featureA.addChild(featureB1);
      featureA.addChild(featureB2);
      featureA.addChild(featureB3);

      const model = new FeatureModel(generateUniqueId(), 'A', featureA);

      const termBuilder = new TermBuilder(model);

      assert.strictEqual(termBuilder.getTerm().toSPASS(), 'and("A",equiv("B1","A"),implies("B2","A"),implies("B3","A"),implies("A",or("B1","B2","B3")),implies("B1",and(not("B2"),not("B3"))),implies("B2",and(not("B1"),not("B3"))),implies("B3",and(not("B1"),not("B2"))))');
    });
  });

  suite('XOR group with two mandatory children', () => {
    test('should return correct term', () => {
      const featureA = new Feature('A', 'A', false, FeatureType.XOR);
      const featureB1 = new Feature('B1', 'B1', false);
      const featureB2 = new Feature('B2', 'B2', false);
      const featureB3 = new Feature('B3', 'B3', true);

      featureA.addChild(featureB1);
      featureA.addChild(featureB2);
      featureA.addChild(featureB3);

      const model = new FeatureModel(generateUniqueId(), 'A', featureA);

      const termBuilder = new TermBuilder(model);

      assert.strictEqual(termBuilder.getTerm().toSPASS(), 'and("A",equiv("B1","A"),equiv("B2","A"),implies("B3","A"),implies("A",or("B1","B2","B3")),implies("B1",and(not("B2"),not("B3"))),implies("B2",and(not("B1"),not("B3"))),implies("B3",and(not("B1"),not("B2"))))');
    });
  });

  suite('GENOR group with three children, min = 2, max = 3', () => {
    test('sshould return correct term', () => {
      const featureA = new Feature('A', 'A', false, FeatureType.GENOR);
      featureA.setCardinalities(2, 3);

      const featureB1 = new Feature('B1', 'B1', true);
      const featureB2 = new Feature('B2', 'B2', true);
      const featureB3 = new Feature('B3', 'B3', true);

      featureA.addChild(featureB1);
      featureA.addChild(featureB2);
      featureA.addChild(featureB3);

      const model = new FeatureModel(generateUniqueId(), 'A', featureA);

      const termBuilder = new TermBuilder(model);

      assert.strictEqual(termBuilder.getTerm().toSPASS(), 'and("A",implies("B1","A"),implies("B2","A"),implies("B3","A"),implies("A",or(and("B1","B2",not("B3")),and("B1","B3",not("B2")),and("B2","B3",not("B1")),and("B1","B2","B3"))))');
    });
  });

  suite('GENOR group with three children and one mandatory child, min = 2, max = 3', () => {
    test('should return correct term', () => {
      const featureA = new Feature('A', 'A', false, FeatureType.GENOR);
      featureA.setCardinalities(2, 3);

      const featureB1 = new Feature('B1', 'B1', false);
      const featureB2 = new Feature('B2', 'B2', true);
      const featureB3 = new Feature('B3', 'B3', true);

      featureA.addChild(featureB1);
      featureA.addChild(featureB2);
      featureA.addChild(featureB3);

      const model = new FeatureModel(generateUniqueId(), 'A', featureA);

      const termBuilder = new TermBuilder(model);

      assert.strictEqual(termBuilder.getTerm().toSPASS(), 'and("A",equiv("B1","A"),implies("B2","A"),implies("B3","A"),implies("A",or(and("B1","B2",not("B3")),and("B1","B3",not("B2")),and("B2","B3",not("B1")),and("B1","B2","B3"))))');
    });
  });

  suite('GENOR group with three children and two mandatory children, min = 2, max = 3', () => {
    test('should return correct term', () => {
      const featureA = new Feature('A', 'A', false, FeatureType.GENOR);
      featureA.setCardinalities(2, 3);

      const featureB1 = new Feature('B1', 'B1', false);
      const featureB2 = new Feature('B2', 'B2', false);
      const featureB3 = new Feature('B3', 'B3', true);

      featureA.addChild(featureB1);
      featureA.addChild(featureB2);
      featureA.addChild(featureB3);

      const model = new FeatureModel(generateUniqueId(), 'A', featureA);

      const termBuilder = new TermBuilder(model);

      assert.strictEqual(termBuilder.getTerm().toSPASS(), 'and("A",equiv("B1","A"),equiv("B2","A"),implies("B3","A"),implies("A",or(and("B1","B2",not("B3")),and("B1","B3",not("B2")),and("B2","B3",not("B1")),and("B1","B2","B3"))))');
    });
  });

  suite('Implies constraint', () => {
    test('should add an implication', () => {
      const featureA = new Feature('A', 'A', false, FeatureType.OR);
      const featureB1 = new Feature('B1', 'B1', true);
      const featureB2 = new Feature('B2', 'B2', true);
      const featureB3 = new Feature('B3', 'B3', true);

      featureA.addChild(featureB1);
      featureA.addChild(featureB2);
      featureA.addChild(featureB3);

      const model = new FeatureModel(generateUniqueId(), 'A', featureA);

      model.addConstraint(new Constraint('IC', new ImpliesTerm(new FeatureTerm(featureB1), new FeatureTerm(featureB3))));

      const termBuilder = new TermBuilder(model);

      assert.strictEqual(termBuilder.getTerm().toSPASS(), 'and("A",implies("B1","A"),implies("B2","A"),implies("B3","A"),implies("A",or("B1","B2","B3")),implies("B1","B3"))');
    });
  });

  suite('Excludes constraint', () => {
    test('should add an negated AND', () => {
      const featureA = new Feature('A', 'A', false, FeatureType.OR);
      const featureB1 = new Feature('B1', 'B1', true);
      const featureB2 = new Feature('B2', 'B2', true);
      const featureB3 = new Feature('B3', 'B3', true);

      featureA.addChild(featureB1);
      featureA.addChild(featureB2);
      featureA.addChild(featureB3);

      const model = new FeatureModel(generateUniqueId(), 'A', featureA);

      model.addConstraint(new Constraint('EC', new ExcludesTerm(new FeatureTerm(featureB1), new FeatureTerm(featureB3))));

      const termBuilder = new TermBuilder(model);

      assert.strictEqual(termBuilder.getTerm().toSPASS(), 'and("A",implies("B1","A"),implies("B2","A"),implies("B3","A"),implies("A",or("B1","B2","B3")),not(and("B1","B3")))');
    });
  });

  suite('Model from Bachelor Thesis by Anna Schmitt', () => {
    test('should return the formula from the thesis', () => {
      const featureA = new Feature('A', 'A');
      const featureB = new Feature('B', 'B', false, FeatureType.OR);
      const featureB1 = new Feature('B1', 'B1');
      const featureB2 = new Feature('B2', 'B2');
      const featureC = new Feature('C', 'C', true, FeatureType.XOR);
      const featureC1 = new Feature('C1', 'C1');
      const featureC2 = new Feature('C2', 'C2');

      featureA.addChild(featureB);
      featureB.addChild(featureB1);
      featureB.addChild(featureB2);

      featureA.addChild(featureC);
      featureC.addChild(featureC1);
      featureC.addChild(featureC2);

      const model = new FeatureModel(generateUniqueId(), 'AnnaSchmitt', featureA);

      model.addConstraint(new Constraint('IC', new ImpliesTerm(new FeatureTerm(featureB2), new FeatureTerm(featureC2))));
      model.addConstraint(new Constraint('EC', new ExcludesTerm(new FeatureTerm(featureB), new FeatureTerm(featureC1))));

      const termBuilder = new TermBuilder(model);

      assert.strictEqual(termBuilder.getTerm().toSPASS(), 'and("A",equiv("B","A"),implies("C","A"),implies("B1","B"),implies("B2","B"),implies("B",or("B1","B2")),implies("C1","C"),implies("C2","C"),implies("C",or("C1","C2")),implies("C1",not("C2")),implies("C2",not("C1")),implies("B2","C2"),not(and("B","C1")))');
    });
  });

  suite('N-ary terms each with only one operand', () => {
    test('should return a formula without n-ary terms with only one operand', () => {
      const featureA = new Feature('A', 'A');
      const featureB = new Feature('B', 'B');
      const featureC = new Feature('C', 'C');
      const featureD = new Feature('D', 'D');
      const featureE = new Feature('E', 'E');

      featureA.addChild(featureB);
      featureA.addChild(featureC);
      featureA.addChild(featureD);
      featureA.addChild(featureE);

      const model = new FeatureModel(generateUniqueId(), 'M', featureA);
      model.addConstraint(new Constraint('ANDWithOneChild', new AndTerm([new FeatureTerm(featureB)])));
      model.addConstraint(new Constraint('ORWithOneChild', new OrTerm([new FeatureTerm(featureC)])));
      model.addConstraint(new Constraint('XORWithOneChild', new XorTerm([new FeatureTerm(featureD)])));
      model.addConstraint(new Constraint('NestedANDandORWithOneChildEach', new AndTerm([new OrTerm([new FeatureTerm(featureE)])])));

      const termBuilder = new TermBuilder(model);
      assert.strictEqual(termBuilder.getTerm().toSPASS(), 'and("A",implies("B","A"),implies("C","A"),implies("D","A"),implies("E","A"),"B","C","D","E")');
    });
  });

  suite('N-ary terms each with no operand', () => {
    test('should throw when trying to add an invalid constraint', () => {
      const featureA = new Feature('A', 'A');
      const featureB = new Feature('B', 'B');
      const featureC = new Feature('C', 'C');
      const featureD = new Feature('D', 'D');
      const featureE = new Feature('E', 'E');

      featureA.addChild(featureB);
      featureA.addChild(featureC);
      featureA.addChild(featureD);
      featureA.addChild(featureE);

      const model = new FeatureModel(generateUniqueId(), 'M', featureA);
      assert.throws(() => model.addConstraint(new Constraint('ANDWithNoChild', new AndTerm([]))));
      assert.throws(() => model.addConstraint(new Constraint('ORWithNoChild', new OrTerm([]))));
      assert.throws(() => model.addConstraint(new Constraint('XORWithNoChild', new XorTerm([]))));
      assert.throws(() => model.addConstraint(new Constraint('NestedANDandORWithNoChild', new AndTerm([new OrTerm([])]))));
    });
  });
});
