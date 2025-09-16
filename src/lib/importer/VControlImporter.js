const xmldom = require('@xmldom/xmldom');

const Common = require('../Common');
const Importer = require('./Importer');
const Constraint = require('../model/Constraint');
const Feature = require('../model/Feature');
const FeatureModel = require('../model/FeatureModel');
const FeatureType = require('../model/FeatureType');
const AndTerm = require('../model/term/AndTerm');
const EquivalentTerm = require('../model/term/EquivalentTerm');
const ExcludesTerm = require('../model/term/ExcludesTerm');
const FeatureTerm = require('../model/term/FeatureTerm');
const ImpliesTerm = require('../model/term/ImpliesTerm');
const NotTerm = require('../model/term/NotTerm');
const OrTerm = require('../model/term/OrTerm');
const XorTerm = require('../model/term/XorTerm');

class VControlImporter extends Importer {
  import (buffer) {
    buffer = super.import(buffer);

    if (buffer) {
      try {
        let xmlDocument = null;

        try {
          xmlDocument = new xmldom.DOMParser().parseFromString(buffer.toString(), 'text/xml');
          if (!xmlDocument) {
            throw new Error();
          }
        } catch (error) {
          throw new Error(typeof window === 'object' && typeof window.t === 'function' ? window.t('InvalidFileContent') : 'Invalid file content');
        }

        this._createModels(xmlDocument);
      } catch (error) {
        this.emit(Importer.ERROR, error);
      } finally {
        this.emit(Importer.COMPLETE);
      }
    }
  }

  _createModels (xmlDocument) {
    for (const modelElement of this._getModelElements(xmlDocument)) {
      try {
        this.featureIds = this._collectIds(this._getFeatureElements(modelElement));
        this.constraintIds = this._collectIds(this._getConstraintElements(modelElement));

        const modelId = this._getModelId(modelElement);
        const modelName = this._getName(modelElement, modelId);
        const model = new FeatureModel(modelId, modelName, this._createFeature(this._getRootFeatureElement(modelElement)));

        model.mute();

        for (const constraintElement of this._getConstraintElements(modelElement)) {
          model.addConstraint(new Constraint(this._getId(constraintElement, this.constraintIds), this._createTerm(this._getRootTermElement(constraintElement), model)));
        }

        model.unmute();

        this.getModels().add(model);
      } catch (error) {
        this.emit(Importer.ERROR, error);
        continue; // on error try to process the next model in file
      }
    }
  }

  _getModelElements (xmlDocument) {
    return Array.from(xmlDocument.getElementsByTagName('models')).filter(modelElement => modelElement.getAttribute('xsi:type') === 'com.prostep.vcontrol.model.feature:FeatureModel');
  }

  _getFeatureElements (modelElement) {
    return Array.from(modelElement.getElementsByTagName('rootFeature')).filter(this._isFeatureElement).concat(Array.from(modelElement.getElementsByTagName('children')).filter(this._isFeatureElement));
  }

  _isFeatureElement (xmlElement) {
    return xmlElement.getAttribute('xsi:type') === 'com.prostep.vcontrol.model.feature:FeatureGroup' || xmlElement.getAttribute('xsi:type') === 'com.prostep.vcontrol.model.feature:Feature';
  }

  _getConstraintElements (modelElement) {
    return Array.from(modelElement.getElementsByTagName('constraints'));
  }

  _collectIds (xmlElements) {
    const ids = new Set();

    xmlElements.forEach(element => {
      const id = element.getAttribute('id');
      if (id) {
        if (ids.has(id)) {
          throw new Error(`Duplicate ID '${id}' found`);
        } else {
          ids.add(id);
        }
      }
    });

    return ids;
  }

  _getModelId (modelElement) {
    // create unique id if xmlElement attribute "id" is missing
    return modelElement.getAttribute('id') || Common.generateUniqueID();
  }

  _getName (xmlElement, defaultName) {
    return xmlElement.getAttribute('name') || defaultName;
  }

  _getRootFeatureElement (modelElement) {
    const rootFeatureElements = modelElement.getElementsByTagName('rootFeature');
    if (rootFeatureElements.length === 0) {
      throw new Error("Element 'rootFeature' not found");
    }
    return rootFeatureElements[0];
  }

  _createFeature (featureElement, parentFeature = null) {
    const id = this._getId(featureElement, this.featureIds);
    const name = this._getName(featureElement, id); // use feature id as name if missing
    const isOptional = this._getIsOptional(featureElement, parentFeature);
    const type = this._getFeatureType(featureElement);

    const feature = new Feature(id, name, isOptional, type);

    if (type === FeatureType.GENOR) {
      feature.setCardinalities(this._getMinimal(featureElement), this._getMaximal(featureElement));
    }

    if (parentFeature) {
      parentFeature.addChild(feature);
    }

    for (const childElement of this._getFeatureChildren(featureElement)) {
      this._createFeature(childElement, feature);
    }

    return feature;
  }

  _getId (constraintElement, assignedIds) {
    const idAttribute = constraintElement.getAttribute('id');
    if (idAttribute) {
      return idAttribute;
    } else {
      // create unique id if xmlElement attribute "id" is missing
      let uniqueId = null;
      do {
        uniqueId = Common.generateUniqueID();
      } while (assignedIds.has(uniqueId));

      assignedIds.add(uniqueId);
      return uniqueId;
    }
  }

  _getIsOptional (featureElement, parentFeature) {
    let isOptional; // features are optional by default except for the root feature

    if (!parentFeature) {
      isOptional = false;
    } else {
      isOptional = !featureElement.hasAttribute('optional') || featureElement.getAttribute('optional') === 'true';
    }

    return isOptional;
  }

  _getFeatureType (featureElement) {
    let type = null;

    if (featureElement.getAttribute('xsi:type') === 'com.prostep.vcontrol.model.feature:FeatureGroup') {
      if (!featureElement.hasAttribute('min') && !featureElement.hasAttribute('max')) {
        type = FeatureType.XOR;
      } else {
        type = FeatureType.GENOR;

        let min = 1;
        if (featureElement.hasAttribute('min')) {
          min = parseInt(featureElement.getAttribute('min'));
        }

        const numberOfChildFeatures = this._getFeatureChildren(featureElement).length;

        let max = numberOfChildFeatures;
        if (featureElement.hasAttribute('max')) {
          max = parseInt(featureElement.getAttribute('max'));
        }

        if (min === 1 && max === 1) {
          type = FeatureType.XOR;
        } else if (min === 1 && max === numberOfChildFeatures) {
          type = FeatureType.OR;
        }
      }
    } else if (featureElement.getAttribute('xsi:type') === 'com.prostep.vcontrol.model.feature:Feature') {
      type = FeatureType.FEATURE;
    } else {
      throw new Error(`Invalid feature type '${type}'`);
    }

    return type;
  }

  _getMinimal (featureElement) {
    const minAttribute = featureElement.getAttribute('min');
    return minAttribute ? parseInt(minAttribute) : 1;
  }

  _getMaximal (featureElement) {
    const maxAttribute = featureElement.getAttribute('max');
    const numberOfChildFeatures = this._getFeatureChildren(featureElement).length || 1;
    return maxAttribute ? parseInt(maxAttribute) : numberOfChildFeatures;
  }

  _getFeatureChildren (featureElement) {
    return Array.from(featureElement.childNodes).filter(childNode => childNode.localName === 'children'); // getElementsByTagName("children") is very slow here (?)
  }

  _getRootTermElement (constraintElement) {
    const rootTermElements = constraintElement.getElementsByTagName('rootTerm');
    if (rootTermElements.length === 0) {
      throw new Error("Element 'rootTerm' not found");
    }
    return rootTermElements[0];
  }

  _createTerm (termElement, featureModel) {
    if (!termElement) {
      throw new Error('Term operand not found');
    }

    const type = termElement.getAttribute('xsi:type');
    if (typeof type === 'undefined') {
      throw new Error("Attribute 'type' not found");
    }

    switch (type) {
      case 'com.prostep.vcontrol.model.terms:AtomicTerm':
        return new FeatureTerm(this._checkAtomicTermOperands(termElement, featureModel));
      case 'com.prostep.vcontrol.model.terms:NotTerm':
        return new NotTerm(this._createTerm(this._checkUnaryTermOperands(termElement), featureModel));
      case 'com.prostep.vcontrol.model.terms:EquivalentTerm':
        return new EquivalentTerm(this._createTerm(this._checkBinaryTermLeftOperand(termElement), featureModel), this._createTerm(this._checkBinaryTermRightOperand(termElement), featureModel));
      case 'com.prostep.vcontrol.model.terms:ExcludesTerm':
        return new ExcludesTerm(this._createTerm(this._checkBinaryTermLeftOperand(termElement), featureModel), this._createTerm(this._checkBinaryTermRightOperand(termElement), featureModel));
      case 'com.prostep.vcontrol.model.terms:ImpliesTerm':
        return new ImpliesTerm(this._createTerm(this._checkBinaryTermLeftOperand(termElement), featureModel), this._createTerm(this._checkBinaryTermRightOperand(termElement), featureModel));
      case 'com.prostep.vcontrol.model.terms:AndTerm':
        return new AndTerm(this._checkNaryTermOperands(termElement).map(operandElement => this._createTerm(operandElement, featureModel)));
      case 'com.prostep.vcontrol.model.terms:OrTerm':
        return new OrTerm(this._checkNaryTermOperands(termElement).map(operandElement => this._createTerm(operandElement, featureModel)));
      case 'com.prostep.vcontrol.model.terms:XorTerm':
        return new XorTerm(this._checkNaryTermOperands(termElement).map(operandElement => this._createTerm(operandElement, featureModel)));
      default:
        throw new Error(`Invalid term type '${type}'`);
    }
  }

  _checkAtomicTermOperands (termElement, featureModel) {
    const elementAttribute = termElement.getAttribute('element');
    if (typeof elementAttribute === 'undefined') {
      throw new Error("Attribute 'element' not found");
    }

    const feature = featureModel.getFeature(elementAttribute);
    if (!feature) {
      throw new Error(`Feature '${elementAttribute}' not found`);
    }

    return feature;
  }

  _checkUnaryTermOperands (termElement) {
    const operands = this._getChildren(termElement);
    if (operands.length !== 1) {
      throw new Error('Invalid number of operands');
    }

    const operand = operands[0];
    if (operand.tagName !== 'operand') {
      throw new Error(`Invalid operand '${operand.tagName}'`);
    }

    return operand;
  }

  _checkBinaryTermLeftOperand (termElement) {
    return this._checkBinaryTermOperand(termElement, 'leftOperand');
  }

  _checkBinaryTermRightOperand (termElement) {
    return this._checkBinaryTermOperand(termElement, 'rightOperand');
  }

  _checkBinaryTermOperand (termElement, tagName) {
    const operands = this._getChildren(termElement);
    if (operands.length !== 2) {
      throw new Error('Invalid number of operands');
    }

    let wantedOperand = null;
    operands.forEach(operand => {
      if (!(operand.tagName === 'leftOperand' || operand.tagName === 'rightOperand')) {
        throw new Error(`Invalid operand '${operand.tagName}'`);
      }
      if (operand.tagName === tagName) {
        wantedOperand = operand;
      }
    });

    if (!wantedOperand) {
      throw new Error(`Operand '${tagName}' not found`);
    }

    return wantedOperand;
  }

  _checkNaryTermOperands (termElement) {
    const operands = this._getChildren(termElement);
    if (operands.length === 0) {
      throw new Error('No operands found');
    }
    operands.forEach(operand => {
      if (operand.tagName !== 'operands') {
        throw new Error(`Invalid operand '${operand.tagName}'`);
      }
    });

    return operands;
  }

  _getChildren (termElement) {
    return Array.from(termElement.childNodes).filter(childNode => 'tagName' in childNode); // check for existing tagName is a workaround for differ between xmldom.Element and xmldom.Node
  }
}

module.exports = VControlImporter;
