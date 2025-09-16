const prettyData = require('pretty-data').pd;

const Analysis = require('../model/Analysis');
const Common = require('../Common');
const Exporter = require('./Exporter');
const FeatureType = require('../model/FeatureType');

class GFMExporter extends Exporter {
  export (featureModel, pseudonymize = false) {
    super.export(featureModel, pseudonymize);

    this.jsonDocument = this._createDocument(featureModel);
    this._addFeatures(featureModel);
    this._addTree(featureModel);
    this._addConstraints(featureModel);
    this._addConjectures(featureModel);
    this._addAnalysisResults(featureModel);
    this._addConfigurations(featureModel);

    return this._format(this.jsonDocument);
  }

  _createDocument (featureModel) {
    return {
      id: this.pseudonymize ? featureModel.getPseudonym() : featureModel.getId(),
      name: this.pseudonymize ? featureModel.getPseudonym() : featureModel.getName(),
      timestamp: (new Date()).toJSON()
    };
  }

  _addFeatures (featureModel) {
    const features = {};

    for (let [featureId, feature] of featureModel.getFeatures()) {
      featureId = this.pseudonymize ? feature.getPseudonym() : featureId;
      features[featureId] = this._createFeatureElement(feature);
    }

    this.jsonDocument.features = features;
  }

  _createFeatureElement (feature) {
    const featureElement = {
      name: this.pseudonymize ? feature.getPseudonym() : feature.getName(),
      optional: feature.isOptional(),
      type: feature.getType()
    };

    if (feature.getType() === FeatureType.GENOR) {
      featureElement.min = feature.getMinimal();
      featureElement.max = feature.getMaximal();
    }

    featureElement.note = feature.getNote();

    return featureElement;
  }

  _addTree (featureModel) {
    this.jsonDocument.tree = this._createTreeElement(featureModel.getRoot());
  }

  _createTreeElement (feature) {
    const treeElement = { id: this.pseudonymize ? feature.getPseudonym() : feature.getId() };

    if (feature.getChildren().length > 0) {
      const children = [];

      for (const child of feature.getChildren()) {
        children.push(this._createTreeElement(child));
      }

      treeElement.children = children;
    }

    return treeElement;
  }

  _addConstraints (featureModel) {
    const constraints = {};

    for (const constraint of featureModel.getConstraints()) {
      const constraintId = this.pseudonymize ? constraint.getPseudonym() : constraint.getId();
      constraints[constraintId] = this._createTermElement(constraint.getTerm());
    }

    this.jsonDocument.constraints = constraints;
  }

  _addConjectures (featureModel) {
    const conjectures = {};

    for (const conjecture of featureModel.getConjectures()) {
      conjectures[this.pseudonymize ? conjecture.getPseudonym() : conjecture.getId()] = this._createTermElement(conjecture.getTerm());
    }

    this.jsonDocument.conjectures = conjectures;
  }

  _createTermElement (term) {
    const termElement = {
      type: term.constructor.name
    };

    const operands = [];

    switch (term.constructor.name) {
      case 'FeatureTerm':
        operands.push(this.pseudonymize ? term.getFeature().getPseudonym() : term.getFeature().getId());
        break;
      case 'NotTerm':
        operands.push(this._createTermElement(term.getOperand()));
        break;
      case 'EquivalentTerm':
      case 'ExcludesTerm':
      case 'ImpliesTerm':
        operands.push(this._createTermElement(term.getLeftOperand()));
        operands.push(this._createTermElement(term.getRightOperand()));
        break;
      case 'AndTerm':
      case 'OrTerm':
      case 'XorTerm':
        for (const operand of term.getOperands()) {
          operands.push(this._createTermElement(operand));
        }
        break;
      default:
        throw new Error(`Invalid term type ${term.constructor.name}`);
    }

    termElement.operands = operands;

    return termElement;
  }

  _addAnalysisResults (featureModel) {
    const results = {};

    const conjectures = {};
    const commonalities = {};

    for (const conjecture of featureModel.getConjectures()) {
      conjectures[this.pseudonymize ? conjecture.getPseudonym() : conjecture.getId()] = conjecture.getStatus();
    }
    for (const featureId in featureModel.getCommonalities()) {
      const feature = featureModel.getFeature(featureId);
      commonalities[this.pseudonymize ? feature.getPseudonym() : featureId] = featureModel.getCommonality(feature);
    }

    results[Analysis.CONSISTENCY] = featureModel.isConsistent();
    results[Analysis.CONJECTURES] = Object.keys(conjectures).length > 0 ? conjectures : null;
    results[Analysis.COMMONFEATURES] = featureModel.getCommonFeatures() && featureModel.getCommonFeatures().map(feature => this.pseudonymize ? feature.getPseudonym() : feature.getId());
    results[Analysis.UNIQUEFEATURES] = featureModel.getUniqueFeatures() && featureModel.getUniqueFeatures().map(feature => this.pseudonymize ? feature.getPseudonym() : feature.getId());
    results[Analysis.DEADFEATURES] = featureModel.getDeadFeatures() && featureModel.getDeadFeatures().map(feature => this.pseudonymize ? feature.getPseudonym() : feature.getId());
    results[Analysis.ATOMICSETS] = featureModel.getAtomicSets() && featureModel.getAtomicSets().map(set => set.map(feature => this.pseudonymize ? feature.getPseudonym() : feature.getId()));
    results[Analysis.POSSIBLECONFIGURATIONS] = featureModel.getPossibleConfigurations();
    results[Analysis.COMMONALITIES] = Object.keys(commonalities).length > 0 ? commonalities : null;

    this.jsonDocument.checks = results;
  }

  _addConfigurations (featureModel) {
    const configurations = {};

    for (const configuration of featureModel.getConfigurations()) {
      configurations[this.pseudonymize ? configuration.getPseudonym() : configuration.getId()] = this._createConfigurationElement(configuration);
    }

    this.jsonDocument.configurations = configurations;
  }

  _createConfigurationElement (configuration) {
    return {
      name: this.pseudonymize ? configuration.getPseudonym() : configuration.getName(),
      mode: configuration.getMode(),
      decisions: Common.mapToObject(configuration.getDecisions(), feature => this.pseudonymize ? feature.getPseudonym() : feature.getId()),
      status: configuration.getStatus()
    };
  }

  _format (jsonDocument) {
    return prettyData.json(jsonDocument);
  }

  getMIMEType () {
    return 'application/json';
  }

  getFileExtension () {
    return '.gfm.json';
  }
}

module.exports = GFMExporter;
