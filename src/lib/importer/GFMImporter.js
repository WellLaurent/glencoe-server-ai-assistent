const BigNumber = require('bignumber.js');

const Analysis = require('../model/Analysis');
const AndTerm = require('../model/term/AndTerm');
const Common = require('../Common');
const Configuration = require('../model/Configuration');
const ConfigurationMode = require('../model/ConfigurationMode');
const ConfigurationStatus = require('../model/ConfigurationStatus');
const Conjecture = require('../model/Conjecture');
const Constraint = require('../model/Constraint');
const EquivalentTerm = require('../model/term/EquivalentTerm');
const ExcludesTerm = require('../model/term/ExcludesTerm');
const Feature = require('../model/Feature');
const FeatureModel = require('../model/FeatureModel');
const FeatureTerm = require('../model/term/FeatureTerm');
const FeatureType = require('../model/FeatureType');
const ImpliesTerm = require('../model/term/ImpliesTerm');
const Importer = require('./Importer');
const NotTerm = require('../model/term/NotTerm');
const OrTerm = require('../model/term/OrTerm');
const XorTerm = require('../model/term/XorTerm');

class GFMImporter extends Importer {
  import (buffer) {
    buffer = super.import(buffer);

    if (buffer) {
      try {
        let jsonDocument = null;

        try {
          jsonDocument = JSON.parse(buffer.toString());
        } catch (error) {
          throw new Error(typeof window === 'object' && typeof window.t === 'function' ? window.t('InvalidFileContent') : 'Invalid file content');
        }

        this._createModel(jsonDocument);
      } catch (error) {
        this.emit(Importer.ERROR, error);
      } finally {
        this.emit(Importer.COMPLETE);
      }
    }
  }

  _createModel (jsonDocument) {
    this.jsonDocument = jsonDocument;

    const modelId = this._checkId(jsonDocument.id);
    const modelName = this._checkName(jsonDocument.name);
    this.model = new FeatureModel(modelId, modelName, this._createFeature(jsonDocument.tree));

    this.model.mute();

    this._addConstraints(jsonDocument.constraints);
    this._addConjectures(jsonDocument.conjectures);
    this._addAnalysisResults(jsonDocument.checks);
    this._addConfigurations(jsonDocument.configurations);

    this.model.unmute();

    this.getModels().add(this.model);
  }

  _createFeature (treeElement, parentFeature = null) {
    if (!treeElement) {
      throw new Error("Property 'tree' not found");
    }
    if (parentFeature && !(parentFeature instanceof Feature)) {
      throw new TypeError("Argument 'parentFeature' must be of type 'Feature'");
    }

    const id = this._checkId(treeElement.id);
    const element = this._checkFeatureElement(id);
    const name = this._checkName(element.name);
    const isOptional = this._checkOptional(element.optional);
    const type = this._checkFeatureType(element.type);

    const feature = new Feature(id, name, isOptional, type);

    if (type === FeatureType.GENOR) {
      feature.setCardinalities(this._checkMin(element.min), this._checkMax(element.max));
    }

    feature.setNote(this._checkNote(element.note));

    if (parentFeature) {
      parentFeature.addChild(feature);
    }

    if (treeElement.children) {
      for (const childElement of treeElement.children) {
        this._createFeature(childElement, feature);
      }
    }

    return feature;
  }

  _createTerm (termElement) {
    if (!termElement) {
      throw new Error('Term operand not found');
    }

    const type = termElement.type;
    if (typeof type === 'undefined') {
      throw new Error("Property 'type' not found");
    }

    let operands;

    switch (type) {
      case 'FeatureTerm':
        operands = this._checkOperands(termElement.operands, 1, 1);
        return new FeatureTerm(this._checkFeature(operands[0]));
      case 'NotTerm':
        operands = this._checkOperands(termElement.operands, 1, 1);
        return new NotTerm(this._createTerm(termElement.operands[0]));
      case 'EquivalentTerm':
        operands = this._checkOperands(termElement.operands, 2, 2);
        return new EquivalentTerm(this._createTerm(termElement.operands[0]), this._createTerm(termElement.operands[1]));
      case 'ExcludesTerm':
        operands = this._checkOperands(termElement.operands, 2, 2);
        return new ExcludesTerm(this._createTerm(termElement.operands[0]), this._createTerm(termElement.operands[1]));
      case 'ImpliesTerm':
        operands = this._checkOperands(termElement.operands, 2, 2);
        return new ImpliesTerm(this._createTerm(termElement.operands[0]), this._createTerm(termElement.operands[1]));
      case 'AndTerm':
        operands = this._checkOperands(termElement.operands, 1);
        return new AndTerm(this._checkOperands(termElement.operands, 1).map(operand => this._createTerm(operand)));
      case 'OrTerm':
        operands = this._checkOperands(termElement.operands, 1);
        return new OrTerm(this._checkOperands(termElement.operands, 1).map(operand => this._createTerm(operand)));
      case 'XorTerm':
        operands = this._checkOperands(termElement.operands, 1);
        return new XorTerm(this._checkOperands(termElement.operands, 1).map(operand => this._createTerm(operand)));
      default:
        throw new Error(`Invalid term type '${type}'`);
    }
  }

  _addConstraints (constraintsElement) {
    if (constraintsElement) {
      for (const constraintId in constraintsElement) {
        const id = this._checkId(constraintId);
        this.model.addConstraint(new Constraint(id, this._createTerm(constraintsElement[id])));
      }
    }
  }

  _addConjectures (conjecturesElement) {
    if (conjecturesElement) {
      for (const conjectureId in conjecturesElement) {
        const id = this._checkId(conjectureId);
        this.model.addConjecture(new Conjecture(id, this._createTerm(conjecturesElement[id])));
      }
    }
  }

  _addAnalysisResults (resultsElement) {
    if (resultsElement) {
      if (typeof resultsElement[Analysis.CONSISTENCY] === 'boolean') {
        this.model.setIsConsistent(resultsElement[Analysis.CONSISTENCY]);
      }
      const conjectureResults = resultsElement[Analysis.CONJECTURES];
      if (typeof conjectureResults === 'object') {
        for (const conjectureId in conjectureResults) {
          const id = this._checkId(conjectureId);
          this.model.getConjecture(id).setStatus(this._checkConjectureStatus(conjectureResults[id]));
        }
      }
      if (Array.isArray(resultsElement[Analysis.COMMONFEATURES])) {
        this.model.setCommonFeatures(resultsElement[Analysis.COMMONFEATURES]);
      }
      if (Array.isArray(resultsElement[Analysis.UNIQUEFEATURES])) {
        this.model.setUniqueFeatures(resultsElement[Analysis.UNIQUEFEATURES]);
      }
      if (Array.isArray(resultsElement[Analysis.DEADFEATURES])) {
        this.model.setDeadFeatures(resultsElement[Analysis.DEADFEATURES]);
      }
      if (Array.isArray(resultsElement[Analysis.ATOMICSETS])) {
        this.model.setAtomicSets(resultsElement[Analysis.ATOMICSETS]);
      }
      if (typeof resultsElement[Analysis.POSSIBLECONFIGURATIONS] === 'string') {
        this.model.setPossibleConfigurations(new BigNumber(resultsElement[Analysis.POSSIBLECONFIGURATIONS]));
      }
      if (typeof resultsElement[Analysis.COMMONALITIES] === 'object') {
        this.model.setCommonalities(resultsElement[Analysis.COMMONALITIES]);
      }
    }
  }

  _checkId (id) {
    if (typeof id === 'undefined') {
      throw new Error("Property 'id' not found");
    }

    return id;
  }

  _checkName (name) {
    if (typeof name === 'undefined') {
      throw new Error("Property 'name' not found");
    }

    return name;
  }

  _checkFeatureElement (featureId) {
    const featureElement = this.jsonDocument.features[featureId];
    if (!featureElement) {
      throw new Error(`Feature '${featureId}' not found`);
    }

    return featureElement;
  }

  _checkOptional (optional) {
    if (typeof optional === 'undefined') {
      throw new Error("Property 'optional' not found");
    }

    return optional;
  }

  _checkFeatureType (type) {
    if (typeof type === 'undefined') {
      throw new Error("Property 'type' not found");
    }
    if (!Object.values(FeatureType).includes(type)) {
      throw new TypeError("Property 'type' must be of type 'FeatureType'");
    }

    return type;
  }

  _checkMin (min) {
    if (typeof min === 'undefined') {
      throw new Error("Property 'min' not found");
    }

    return min;
  }

  _checkMax (max) {
    if (typeof max === 'undefined') {
      throw new Error("Property 'max' not found");
    }

    return max;
  }

  _checkNote (note) {
    return typeof note === 'string' ? note : '';
  }

  _checkOperands (operands, minOperandCount, maxOperandCount = null) {
    if (!operands) {
      throw new Error("Property 'operands' not found");
    }
    if (!Array.isArray(operands)) {
      throw new TypeError("Property 'operands' must be of type 'Array'");
    }
    if (operands.length < minOperandCount) {
      throw new TypeError(`Property 'operands' must be an array with minimal length ${minOperandCount}`);
    }
    if (maxOperandCount && operands.length > maxOperandCount) {
      throw new TypeError(`Property 'operands' must be an array with maximal length ${maxOperandCount}`);
    }

    return operands;
  }

  _checkFeature (featureId) {
    const feature = this.model.getFeature(featureId);
    if (!feature) {
      throw new Error(`Feature '${featureId}' not found`);
    }

    return feature;
  }

  _checkConjectureStatus (status) {
    if (typeof status === 'undefined') {
      throw new Error("Property 'status' not found");
    }

    return status;
  }

  _addConfigurations (configurationsElement) {
    if (configurationsElement) {
      for (const configurationId in configurationsElement) {
        const id = this._checkId(configurationId);

        const configurationElement = configurationsElement[id];

        const configuration = new Configuration(id, this._checkName(configurationElement.name), this.model, this._checkConfigurationMode(configurationElement.mode));
        configuration._setDecisions(Common.objectToMap(this._checkDecisions(configurationElement.decisions), featureId => this.model.getFeature(featureId)), this._checkConfigurationStatus(configurationElement.status));

        this.model.addConfiguration(configuration);
      }
    }
  }

  _checkConfigurationMode (mode) {
    if (typeof mode === 'undefined') {
      throw new Error("Property 'mode' not found");
    }
    if (!Object.values(ConfigurationMode).includes(mode)) {
      throw new TypeError("Property 'mode' must be of type 'ConfigurationMode'");
    }

    return mode;
  }

  _checkDecisions (decisions) {
    if (!decisions) {
      throw new Error("Property 'decisions' not found");
    }

    return decisions;
  }

  _checkConfigurationStatus (status) {
    if (typeof status === 'undefined') {
      throw new Error("Property 'status' not found");
    }
    if (!Object.values(ConfigurationStatus).includes(status)) {
      throw new TypeError("Property 'status' must be of type 'ConfigurationStatus'");
    }

    return status;
  }
}

module.exports = GFMImporter;
