const prettyData = require('pretty-data').pd;
const xmldom = require('@xmldom/xmldom');

const Exporter = require('./Exporter');
const Common = require('../Common');
const FeatureType = require('../model/FeatureType');

const PV_VERSION = '1.5';

class PureVariantsExporter extends Exporter {
  export (featureModel, pseudonymize = false) {
    super.export(featureModel, pseudonymize);

    this.uniqueNames = this._createUniqueNames(featureModel);

    this.xmlDocument = this._createDocument(featureModel);
    this._addFeatures(featureModel);
    this._addConstraints(featureModel);

    return this._format(this._serialize(this.xmlDocument));
  }

  _createUniqueNames (featureModel) {
    const uniqueNames = new Map();
    const usedNames = new Set();

    for (const [featureId, feature] of featureModel.getFeatures()) {
      const name = `_${feature.getName().replaceAll(/[^\w]/g, '_')}`;

      let uniqueName = name;
      let counter = 2;
      while (usedNames.has(uniqueName)) {
        uniqueName = `${name}_${counter++}`;
      }

      usedNames.add(uniqueName);
      uniqueNames.set(featureId, uniqueName);
    }

    return uniqueNames;
  }

  _getUniqueName (feature) {
    return this.pseudonymize ? `_${feature.getPseudonym()}` : this.uniqueNames.get(feature.getId());
  }

  _createDocument (featureModel) {
    const xmlDocument = new xmldom.DOMParser().parseFromString(`<cm:consulmodel xmlns:cm="http://www.pure-systems.com/consul/model" cm:id="${this.pseudonymize ? featureModel.getPseudonym() : featureModel.getId()}" cm:type="ps:fm" cm:version="${PV_VERSION}"></cm:consulmodel>`, 'text/xml');

    const headElement = xmlDocument.createElement('cm:head');
    const propertiesElement = xmlDocument.createElement('cm:properties');

    const namePropertyElement = xmlDocument.createElement('cm:property');
    namePropertyElement.setAttribute('cm:id', Common.generateUniqueID());
    namePropertyElement.setAttribute('cm:type', 'ps:string');
    namePropertyElement.setAttribute('cm:invisible', 'true');
    namePropertyElement.setAttribute('cm:name', 'ps:name');

    const nameConstantElement = xmlDocument.createElement('cm:constant');
    nameConstantElement.setAttribute('cm:id', Common.generateUniqueID());
    nameConstantElement.setAttribute('cm:type', 'ps:string');
    nameConstantElement.textContent = this.pseudonymize ? featureModel.getPseudonym() : featureModel.getName();

    namePropertyElement.appendChild(nameConstantElement);
    propertiesElement.appendChild(namePropertyElement);

    const createdPropertyElement = xmlDocument.createElement('cm:property');
    createdPropertyElement.setAttribute('cm:id', Common.generateUniqueID());
    createdPropertyElement.setAttribute('cm:type', 'ps:datetime');
    createdPropertyElement.setAttribute('cm:invisible', 'true');
    createdPropertyElement.setAttribute('cm:name', 'ps:created');

    const createdConstantElement = xmlDocument.createElement('cm:constant');
    createdConstantElement.setAttribute('cm:id', Common.generateUniqueID());
    createdConstantElement.setAttribute('cm:type', 'ps:datetime');
    createdConstantElement.textContent = new Date().toISOString();

    createdPropertyElement.appendChild(createdConstantElement);
    propertiesElement.appendChild(createdPropertyElement);

    headElement.appendChild(propertiesElement);
    xmlDocument.documentElement.appendChild(headElement);

    return xmlDocument;
  }

  _getModelElement () {
    return this.xmlDocument.documentElement;
  }

  _addFeatures (featureModel) {
    const elementsElement = this.xmlDocument.createElement('cm:elements');
    elementsElement.setAttribute('cm:rootid', this.pseudonymize ? featureModel.getRoot().getPseudonym() : featureModel.getRoot().getId());
    this._getModelElement().appendChild(elementsElement);

    this.elementElements = new Map();

    this._addFeature(featureModel.getRoot());
  }

  _getElementsElement () {
    return this.xmlDocument.getElementsByTagName('cm:elements')[0];
  }

  _addFeature (feature) {
    const featureElement = this.xmlDocument.createElement('cm:element');
    featureElement.setAttribute('cm:id', this.pseudonymize ? feature.getPseudonym() : feature.getId());
    featureElement.setAttribute('cm:name', this._getUniqueName(feature));
    featureElement.setAttribute('cm:type', 'ps:feature');
    featureElement.setAttribute('cm:class', 'ps:feature');
    featureElement.setAttribute('cm:default', feature.getParent() && feature.isOptional() ? 'off' : 'on');

    featureElement.appendChild(this._createVisibleNameElement(feature));
    featureElement.appendChild(this._createDescriptionElement(feature));

    const parentFeature = feature.getParent();
    if (parentFeature) {
      featureElement.appendChild(this._createParentRelationsElement(parentFeature));
    }

    if (feature.hasChildren()) {
      featureElement.appendChild(this._createChildrenRelationsElement(feature));
    }

    this._getElementsElement().appendChild(featureElement);

    this.elementElements.set(feature.getId(), featureElement);

    for (const childFeature of feature.getChildren()) {
      this._addFeature(childFeature);
    }
  }

  _getFeatureElement (feature) {
    return this.elementElements.get(feature.getId());
  }

  _createVisibleNameElement (feature) {
    const vnameElement = this.xmlDocument.createElement('cm:vname');

    const mimedescElement = this.xmlDocument.createElement('cm:mimedesc');
    mimedescElement.setAttribute('cm:id', Common.generateUniqueID());
    mimedescElement.setAttribute('cm:mimetype', 'text/plain');
    mimedescElement.setAttribute('cm:encoding', 'utf-8');
    mimedescElement.textContent = this.pseudonymize ? feature.getPseudonym() : feature.getName();

    vnameElement.appendChild(mimedescElement);

    return vnameElement;
  }

  _createDescriptionElement (feature) {
    const descElement = this.xmlDocument.createElement('cm:desc');

    const mimedescElement = this.xmlDocument.createElement('cm:mimedesc');
    mimedescElement.setAttribute('cm:id', Common.generateUniqueID());
    mimedescElement.setAttribute('cm:mimetype', 'text/plain');
    mimedescElement.setAttribute('cm:encoding', 'utf-8');
    mimedescElement.textContent = feature.getNote();

    descElement.appendChild(mimedescElement);

    return descElement;
  }

  _createParentRelationsElement (parentFeature) {
    const relationsElement = this.xmlDocument.createElement('cm:relations');
    relationsElement.setAttribute('cm:id', Common.generateUniqueID());
    relationsElement.setAttribute('cm:class', 'ps:parents');

    const relationElement = this.xmlDocument.createElement('cm:relation');
    relationElement.setAttribute('cm:id', Common.generateUniqueID());
    relationElement.setAttribute('cm:type', 'ps:parent');

    const targetElement = this.xmlDocument.createElement('cm:target');
    targetElement.setAttribute('cm:id', Common.generateUniqueID());
    targetElement.textContent = `./${this.pseudonymize ? parentFeature.getPseudonym() : parentFeature.getId()}`;

    relationElement.appendChild(targetElement);
    relationsElement.appendChild(relationElement);

    return relationsElement;
  }

  _createChildrenRelationsElement (feature) {
    const children = Object.values(feature.getChildren());

    const relationsElement = this.xmlDocument.createElement('cm:relations');
    relationsElement.setAttribute('cm:id', Common.generateUniqueID());
    relationsElement.setAttribute('cm:class', 'ps:children');

    if (feature.getType() === FeatureType.FEATURE) {
      const optionalChildren = children.filter(childFeature => childFeature.isOptional());
      if (optionalChildren.length) {
        const relationElement = this._createRelationElement(optionalChildren);
        relationElement.setAttribute('cm:type', 'ps:optional');
        relationElement.setAttribute('cm:range', '[0, n]');

        relationsElement.appendChild(relationElement);
      }

      const mandatoryChildren = children.filter(childFeature => childFeature.isMandatory());
      if (mandatoryChildren.length) {
        const relationElement = this._createRelationElement(mandatoryChildren);
        relationElement.setAttribute('cm:type', 'ps:mandatory');
        relationElement.setAttribute('cm:range', 'n');

        relationsElement.appendChild(relationElement);
      }
    } else {
      const relationElement = this._createRelationElement(children);

      if (children.some(childFeature => childFeature.isMandatory())) {
        throw new Error(typeof window === 'object' && typeof window.t === 'function' ? window.t('PVNoSupportForMandatoryChildren') : 'pure::variants does not support mandatory child features of alternatives or selections');
      }

      switch (feature.getType()) {
        case FeatureType.XOR:
          relationElement.setAttribute('cm:type', 'ps:alternative');
          relationElement.setAttribute('cm:range', '1');
          break;
        case FeatureType.OR:
          relationElement.setAttribute('cm:type', 'ps:or');
          relationElement.setAttribute('cm:range', '[1, n]');
          break;
        case FeatureType.GENOR:
          relationElement.setAttribute('cm:type', 'ps:or');
          relationElement.setAttribute('cm:range', `[${feature.getMinimal()}, ${feature.getMaximal()}]`);
          break;
      }

      relationsElement.appendChild(relationElement);
    }

    return relationsElement;
  }

  _createRelationElement (children) {
    const relationElement = this.xmlDocument.createElement('cm:relation');
    relationElement.setAttribute('cm:id', Common.generateUniqueID());

    for (const childFeature of children) {
      const targetElement = this.xmlDocument.createElement('cm:target');
      targetElement.setAttribute('cm:id', Common.generateUniqueID());
      targetElement.textContent = `./${this.pseudonymize ? childFeature.getPseudonym() : childFeature.getId()}`;
      relationElement.appendChild(targetElement);
    }

    return relationElement;
  }

  _addConstraints (featureModel) {
    const restrictionsElement = this.xmlDocument.createElement('cm:restrictions');
    this._getModelElement().appendChild(restrictionsElement);

    const constraintsDefinedByFeature = new Map();

    for (const constraint of featureModel.getConstraints()) {
      const features = constraint.getFeatures();
      if (features.size > 0) {
        const definingFeature = features.values().next().value;

        if (!constraintsDefinedByFeature.has(definingFeature)) {
          constraintsDefinedByFeature.set(definingFeature, new Set());
        }

        constraintsDefinedByFeature.get(definingFeature).add(this._createRestrictionElement(constraint));
      }
    }

    for (const [definingFeature, restrictionElements] of constraintsDefinedByFeature) {
      const constraintId = Common.generateUniqueID();

      const restsetElement = this.xmlDocument.createElement('cm:restset');
      restsetElement.setAttribute('cm:id', constraintId);
      restsetElement.setAttribute('cm:constraint', 'true');

      for (const restrictionElement of restrictionElements) {
        restsetElement.appendChild(restrictionElement);
      }

      this._getRestrictionsElement().appendChild(restsetElement);

      this._getFeatureElement(definingFeature).setAttribute('cm:constraint', constraintId);
    }
  }

  _getRestrictionsElement () {
    return this.xmlDocument.getElementsByTagName('cm:restrictions')[0];
  }

  _createRestrictionElement (constraint) {
    const term = constraint.getTerm();

    const scriptElement = this.xmlDocument.createElement('cm:script');
    scriptElement.setAttribute('cm:id', Common.generateUniqueID());
    scriptElement.setAttribute('cm:language', 'ps:pvscl');
    scriptElement.setAttribute('cm:type', 'ps:boolean');

    let script = this._getRestrictionScript(term);
    if (script.startsWith('(') && script.endsWith(')')) {
      script = script.substring(1, script.length - 1);
    }

    scriptElement.textContent = script;

    const restrictionElement = this.xmlDocument.createElement('cm:restriction');
    restrictionElement.setAttribute('cm:id', Common.generateUniqueID());
    restrictionElement.appendChild(scriptElement);

    return restrictionElement;
  }

  _getRestrictionScript (term) {
    let script;

    switch (term.constructor.name) {
      case 'AndTerm':
        script = this._toBinaryRestrictionScript('AND', term.getOperands());
        break;
      case 'EquivalentTerm':
        script = `(${this._getRestrictionScript(term.getLeftOperand())} EQUALS ${this._getRestrictionScript(term.getRightOperand())})`;
        break;
      case 'ExcludesTerm':
        script = `NOT(${this._getRestrictionScript(term.getLeftOperand())} AND ${this._getRestrictionScript(term.getRightOperand())})`;
        break;
      case 'FeatureTerm':
        script = this._getUniqueName(term.getFeature());
        break;
      case 'ImpliesTerm':
        script = `(${this._getRestrictionScript(term.getLeftOperand())} IMPLIES ${this._getRestrictionScript(term.getRightOperand())})`;
        break;
      case 'NotTerm':
        script = `NOT(${this._getRestrictionScript(term.getOperand())})`;
        break;
      case 'OrTerm':
        script = this._toBinaryRestrictionScript('OR', term.getOperands());
        break;
      case 'XorTerm':
        script = this._toBinaryRestrictionScript('XOR', term.getOperands());
        break;
      default:
        throw new Error(`Invalid term type ${term.constructor.name}`);
    }

    return script;
  }

  _toBinaryRestrictionScript (naryOperator, operands) {
    if (operands.length > 2) {
      return `(${this._getRestrictionScript(operands[0])} ${naryOperator} ${this._toBinaryRestrictionScript(naryOperator, operands.slice(1))})`;
    } else if (operands.length === 2) {
      return `(${this._getRestrictionScript(operands[0])} ${naryOperator} ${this._getRestrictionScript(operands[1])})`;
    } else {
      throw new Error(`${naryOperator} term has less than two operands`);
    }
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
    return '.xfm';
  }
}

module.exports = PureVariantsExporter;
