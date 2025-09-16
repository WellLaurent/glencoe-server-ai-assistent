const AndTerm = require('../model/term/AndTerm');
const Common = require('../Common');
const EquivalentTerm = require('../model/term/EquivalentTerm');
const FeatureTerm = require('../model/term/FeatureTerm');
const FeatureType = require('../model/FeatureType');
const ImpliesTerm = require('../model/term/ImpliesTerm');
const NotTerm = require('../model/term/NotTerm');
const OrTerm = require('../model/term/OrTerm');

class TermBuilder {
  constructor (featureModel) {
    if (featureModel.constructor.name !== 'FeatureModel') { // workaround in order to prevent cyclic dependency
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }

    this.featureModel = featureModel;

    this._build();
  }

  _build () {
    this.variables = this._createVariables();
    this.term = this._createTerm();
  }

  _createVariables () {
    return Array.from(this.featureModel.getFeatures().keys());
  }

  _createTerm () {
    this.operands = [];

    this._addFeatures();
    this._addConstraints();

    return new AndTerm(this.operands);
  }

  _addFeatures () {
    this._addRootFeature();
    this._addParentChildrenRelations();
  }

  _addRootFeature () {
    this.operands.push(new FeatureTerm(this.featureModel.getRoot()));
  }

  _addParentChildrenRelations () {
    Array.from(this.featureModel.getFeatures().values()).filter(feature => feature.hasChildren()).forEach(feature => {
      this._addParentChildrenRelation(feature);
    });
  }

  _addParentChildrenRelation (parentFeature) {
    this._addFeatureChild(parentFeature);

    switch (parentFeature.getType()) {
      case FeatureType.OR:
        this._addORGroup(parentFeature);
        break;
      case FeatureType.XOR:
        this._addXORGroup(parentFeature);
        break;
      case FeatureType.GENOR:
        this._addGENORGroup(parentFeature);
        break;
    }
  }

  _addFeatureChild (parentFeature) {
    parentFeature.getChildren().forEach(childFeature => {
      if (childFeature.isOptional()) {
        this._addOptionalFeatureChild(parentFeature, childFeature);
      } else {
        this._addMandatoryFeatureChild(parentFeature, childFeature);
      }
    });
  }

  _addOptionalFeatureChild (parentFeature, childFeature) {
    this.operands.push(new ImpliesTerm(new FeatureTerm(childFeature), new FeatureTerm(parentFeature)));
  }

  _addMandatoryFeatureChild (parentFeature, childFeature) {
    this.operands.push(new EquivalentTerm(new FeatureTerm(childFeature), new FeatureTerm(parentFeature)));
  }

  _addORGroup (parentFeature) {
    this.operands.push(new ImpliesTerm(new FeatureTerm(parentFeature), new OrTerm(parentFeature.getChildren().map(childFeature => new FeatureTerm(childFeature)))));
  }

  _addXORGroup (parentFeature) {
    this._addORGroup(parentFeature);

    const childFeatures = parentFeature.getChildren();
    const childIndices = Common.createEnumerationArray(childFeatures.length);

    for (const selectedChildIndex of childIndices) {
      const selectedChildIndices = [selectedChildIndex];
      const excludedChildIndices = Common.createDifference(childIndices, selectedChildIndices);

      if (excludedChildIndices.length) {
        this.operands.push(new ImpliesTerm(new FeatureTerm(childFeatures[selectedChildIndex]), new AndTerm(excludedChildIndices.map(excludedChildIndex => {
          return new NotTerm(new FeatureTerm(childFeatures[excludedChildIndex]));
        }))));
      }
    }
  }

  _addGENORGroup (parentFeature) {
    if (parentFeature.getMinimal() === 1 && parentFeature.getMaximal() === parentFeature.getChildCount()) {
      this._addORGroup(parentFeature);
    } else if (parentFeature.getMinimal() === 1 && parentFeature.getMaximal() === 1) {
      this._addXORGroup(parentFeature);
    } else {
      const childFeatures = parentFeature.getChildren();
      const childIndices = Common.createEnumerationArray(childFeatures.length);

      const validSelections = TermBuilder._createValidGENORGroupSelections(parentFeature);
      const validAssignments = validSelections.map(selectedChildIndices => {
        const excludedChildIndices = Common.createDifference(childIndices, selectedChildIndices);
        return new AndTerm(selectedChildIndices.map(selectedChildIndex => new FeatureTerm(childFeatures[selectedChildIndex])).concat(excludedChildIndices.map(excludedChildIndex => new NotTerm(new FeatureTerm(childFeatures[excludedChildIndex])))));
      });

      this.operands.push(new ImpliesTerm(new FeatureTerm(parentFeature), new OrTerm(validAssignments)));
    }
  }

  static _createValidGENORGroupSelections (parentFeature) {
    return Common.createSubSets(Common.createEnumerationArray(parentFeature.getChildCount()), parentFeature.getMinimal(), parentFeature.getMaximal());
  }

  static _createANDOfFeatures (parentFeature, childIndices, negateFeatures = false) {
    return new AndTerm(childIndices.map(childIndex => {
      const featureTerm = new FeatureTerm(parentFeature.getChildren()[childIndex]);
      return negateFeatures ? new NotTerm(featureTerm) : featureTerm;
    }));
  }

  _addConstraints () {
    this.featureModel.getConstraints().forEach(constraint => {
      this.operands.push(constraint.getTerm());
    });
  }

  getVariables () {
    return this.variables;
  }

  getTerm () {
    return this.term;
  }
}

module.exports = TermBuilder;
