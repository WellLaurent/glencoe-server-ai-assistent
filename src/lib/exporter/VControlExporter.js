const prettyData = require('pretty-data').pd;
const xmldom = require('@xmldom/xmldom');

const Exporter = require('./Exporter');
const FeatureType = require('../model/FeatureType');

class VControlExporter extends Exporter {
  export (featureModel, pseudonymize = false) {
    super.export(featureModel, pseudonymize);

    this.xmlDocument = this._createDocument(featureModel);
    this._addFeatures(featureModel);
    this._addConstraints(featureModel);

    return this._format(this._serialize(this.xmlDocument));
  }

  _createDocument (featureModel) {
    const xmlDocument = new xmldom.DOMParser().parseFromString('<xmi:XMI xmi:version="2.0" xmlns:xmi="http://www.omg.org/XMI" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:com.prostep.vcontrol.model.common="http://www.prostep.com/vcontrol/model/common.ecore" xmlns:com.prostep.vcontrol.model.feature="http://www.prostep.com/vcontrol/model/feature.ecore" xmlns:com.prostep.vcontrol.model.terms="http://www.prostep.com/vcontrol/model/terms.ecore"></xmi:XMI>', 'text/xml');

    const featureModelId = this.pseudonymize ? featureModel.getPseudonym() : featureModel.getId();
    const featureModelName = this.pseudonymize ? featureModel.getPseudonym() : featureModel.getName();

    const projectElement = xmlDocument.createElement('com.prostep.vcontrol.model.common:ImpProject');
    projectElement.setAttribute('id', featureModelId);
    projectElement.setAttribute('name', featureModelName);

    const modelElement = xmlDocument.createElement('models');
    modelElement.setAttribute('xsi:type', 'com.prostep.vcontrol.model.feature:FeatureModel');
    modelElement.setAttribute('id', featureModelId);
    modelElement.setAttribute('name', featureModelName);

    projectElement.appendChild(modelElement);
    xmlDocument.documentElement.appendChild(projectElement);

    return xmlDocument;
  }

  _addFeatures (featureModel) {
    this._getModel().appendChild(this._createFeatureElement(featureModel.getRoot()));
  }

  _getModel () {
    return this.xmlDocument.getElementsByTagName('models')[0];
  }

  _createFeatureElement (feature) {
    const featureElement = !feature.getParent() ? this.xmlDocument.createElement('rootFeature') : this.xmlDocument.createElement('children');
    featureElement.setAttribute('xsi:type', feature.getType() === FeatureType.FEATURE ? 'com.prostep.vcontrol.model.feature:Feature' : 'com.prostep.vcontrol.model.feature:FeatureGroup');
    featureElement.setAttribute('id', this.pseudonymize ? feature.getPseudonym() : feature.getId());
    featureElement.setAttribute('name', this.pseudonymize ? feature.getPseudonym() : feature.getName());

    if (feature.isMandatory()) {
      featureElement.setAttribute('optional', 'false');
    }

    switch (feature.getType()) {
      case FeatureType.OR:
        featureElement.setAttribute('max', feature.getChildCount());
        break;
      case FeatureType.GENOR:
        featureElement.setAttribute('min', feature.getMinimal());
        featureElement.setAttribute('max', feature.getMaximal());
        break;
      default:
        break;
    }

    for (const childFeature of feature.getChildren()) {
      featureElement.appendChild(this._createFeatureElement(childFeature));
    }

    return featureElement;
  }

  _addConstraints (featureModel) {
    const modelElement = this._getModel();
    for (const constraint of featureModel.getConstraints()) {
      modelElement.appendChild(this._createConstraintElement(constraint));
    }
  }

  _createConstraintElement (constraint) {
    const constraintElement = this.xmlDocument.createElement('constraints');
    constraintElement.setAttribute('id', this.pseudonymize ? constraint.getPseudonym() : constraint.getId());
    constraintElement.appendChild(this._createTermElement(constraint.getTerm(), 'rootTerm'));
    return constraintElement;
  }

  _createTermElement (term, tagName) {
    const termElement = this.xmlDocument.createElement(tagName);

    let className = term.constructor.name;
    if (className === 'FeatureTerm') {
      className = 'AtomicTerm';
    }

    termElement.setAttribute('xsi:type', `com.prostep.vcontrol.model.terms:${className}`);

    switch (className) {
      case 'AtomicTerm':
        termElement.setAttribute('element', this.pseudonymize ? term.getFeature().getPseudonym() : term.getFeature().getId());
        break;
      case 'NotTerm':
        termElement.appendChild(this._createTermElement(term.getOperand(), 'operand'));
        break;
      case 'EquivalentTerm':
      case 'ExcludesTerm':
      case 'ImpliesTerm':
        termElement.appendChild(this._createTermElement(term.getLeftOperand(), 'leftOperand'));
        termElement.appendChild(this._createTermElement(term.getRightOperand(), 'rightOperand'));
        break;
      case 'AndTerm':
      case 'OrTerm':
      case 'XorTerm':
        for (const operand of term.getOperands()) {
          termElement.appendChild(this._createTermElement(operand, 'operands'));
        }
        break;
      default:
        throw new Error(`Invalid term type ${term.constructor.name}`);
    }

    return termElement;
  }

  _serialize (xmlDocument) {
    return '<?xml version="1.0" encoding="utf-8"?>' + new xmldom.XMLSerializer().serializeToString(xmlDocument);
  }

  _format (xmlString) {
    return prettyData.xml(xmlString);
  }

  getMIMEType () {
    return 'text/xml';
  }

  getFileExtension () {
    return '.xmi';
  }
}

module.exports = VControlExporter;
