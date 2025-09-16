const Common = require('../Common');
const ConfigurationMode = require('./ConfigurationMode');
const ConfigurationStatus = require('./ConfigurationStatus');
const Event = require('../Event');
const Feature = require('./Feature');
const FeatureDecision = require('./FeatureDecision');
const FormulaField = require('../formula/FormulaField');
const Model = require('./Model');
const ModificationType = require('./ModificationType');

class Configuration extends Model {
  constructor (id, name, featureModel, mode = ConfigurationMode.AUTOMATIC) {
    super(id);

    this.setName(name);

    if (featureModel.constructor.name !== 'FeatureModel') { // workaround in order to prevent cyclic dependency
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }
    this.model = featureModel;

    if (!Object.values(ConfigurationMode).includes(mode)) {
      throw new TypeError("Argument 'mode' must be of type 'ConfigurationMode'");
    }
    this.mode = mode;

    this.decisions = new Map();
    for (const feature of this.model.getFeatures().values()) {
      this.decisions.set(feature, FeatureDecision.UNDECIDED);
    }

    this._setStatus(ConfigurationStatus.UNDEFINED);

    Event.emit(Configuration.CREATED, this);
  }

  getName () {
    return this.name;
  }

  setName (value) {
    if (typeof value !== 'string') {
      throw new TypeError("Argument 'value' must be of type 'string'");
    }

    if (value.length === 0) {
      throw new Error(typeof window === 'object' && typeof window.t === 'function' ? window.t('MustBeNonEmptyString_identifier', { identifier: window.t('Name') }) : 'Name must be a non-empty string');
    }

    if (value.match(Model.WHITESPACE_ONLY)) {
      throw new Error('Name may not consist of whitespace characters only');
    }

    if (this._containsInvalidCharacters(value)) {
      const chars = this._getInvalidCharacters().join(' ');
      throw new Error(typeof window === 'object' && typeof window.t === 'function' ? window.t('MayNotContainChars_identifier_chars', { identifier: window.t('Name'), chars }) : `Name may not contain the following characters: ${chars}`);
    }

    if (value !== this.name) {
      const modification = {
        type: ModificationType.CHANGED_CONFIGURATION_NAME,
        configuration: this,
        nameBefore: this.name,
        nameAfter: value
      };

      this.name = value;

      this._onModification(modification);
    }
  }

  getModel () {
    return this.model;
  }

  getMode () {
    return this.mode;
  }

  getDecision (feature) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    if (!this.model.containsFeature(feature)) {
      throw new Error(`Feature '${feature.getId()}' must be a part of the configured feature model`);
    }

    return this.getDecisions().get(feature);
  }

  getDecisions () {
    return this.decisions;
  }

  _setDecisions (decisions, status = null) {
    for (const feature of this.decisions.keys()) {
      this.decisions.set(feature, FeatureDecision.UNDECIDED);
    }

    for (const [feature, decision] of decisions) {
      if (!this.model.containsFeature(feature)) {
        throw new Error(`Feature '${feature.getId()}' must be a part of the configured feature model`);
      }

      if (!Object.values(FeatureDecision).includes(decision)) {
        throw new TypeError(`Value '${decision}' must be of type 'FeatureDecision'`);
      }

      this.decisions.set(feature, decision);
    }

    if (status) {
      this._setStatus(status);
    }
  }

  setUserDecision (feature, decision) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    if (!this.model.containsFeature(feature)) {
      throw new Error(`Feature '${feature.getId()}' must be a part of the configured feature model`);
    }

    if (decision === FeatureDecision.SYSTEM_SELECTED || decision === FeatureDecision.SYSTEM_DESELECTED) {
      throw new TypeError("Argument 'decision' must not be of value 'FeatureDecision.SYSTEM_SELECTED' or 'FeatureDecision.SYSTEM_DESELECTED'");
    }

    const currentDecision = this.decisions.get(feature);

    if (currentDecision === FeatureDecision.SYSTEM_SELECTED || currentDecision === FeatureDecision.SYSTEM_DESELECTED) {
      throw new TypeError("Argument 'decision' must not be of value 'FeatureDecision.UNDECIDED', 'FeatureDecision.USER_SELECTED' or 'FeatureDecision.USER_DESELECTED' if current value is 'FeatureDecision.SYSTEM_SELECTED' or 'FeatureDecision.SYSTEM_DESELECTED'");
    }

    if (currentDecision === decision) {
      decision = FeatureDecision.UNDECIDED;
    }

    const modification = {
      type: ModificationType.CHANGED_CONFIGURATION_DECISION,
      configuration: this,
      feature,
      decisionBefore: currentDecision,
      decisionAfter: decision
    };

    this.decisions.set(feature, decision);

    this._onModification(modification);

    Event.emit(Configuration.CHANGED_DECISION, this, feature, decision);
  }

  setSystemDecisions (systemDecisions, status) {
    for (const [feature, decision] of this.decisions) {
      if (decision === FeatureDecision.SYSTEM_SELECTED || decision === FeatureDecision.SYSTEM_DESELECTED) {
        this.decisions.set(feature, FeatureDecision.UNDECIDED);
      }
    }

    const variables = this.model.getFormula(FormulaField.VARIABLES);

    const systemSelectedVariables = systemDecisions.selected;
    for (let i = 0; i < systemSelectedVariables.length; i++) {
      const feature = this.model.getFeature(variables[systemSelectedVariables[i]]);
      if (feature) {
        this.decisions.set(feature, FeatureDecision.SYSTEM_SELECTED);
      }
    }

    const systemDeselectedVariables = systemDecisions.deselected;
    for (let i = 0; i < systemDeselectedVariables.length; i++) {
      const feature = this.model.getFeature(variables[systemDeselectedVariables[i]]);
      if (feature) {
        this.decisions.set(feature, FeatureDecision.SYSTEM_DESELECTED);
      }
    }

    this._setStatus(status);

    this.model._emitModificationEvents();
  }

  getStatus () {
    return this.status;
  }

  _setStatus (value) {
    if (!Object.values(ConfigurationStatus).includes(value)) {
      throw new TypeError("Argument 'value' must be of type 'ConfigurationStatus'");
    }

    this.status = value;
  }

  getFormulae () {
    const variables = this.model.getFormula(FormulaField.VARIABLES);
    const userSelectedVariables = [];
    const userDeselectedVariables = [];

    for (const [feature, decision] of this.decisions) {
      if (decision === FeatureDecision.USER_SELECTED) {
        userSelectedVariables.push(variables.indexOf(feature.getId()));
      }
      if (decision === FeatureDecision.USER_DESELECTED) {
        userDeselectedVariables.push(variables.indexOf(feature.getId()));
      }
    }

    return {
      [FormulaField.SPASS]: this.model.getFormula(FormulaField.SPASS),
      [FormulaField.VARIABLES]: variables,
      [FormulaField.USER_SELECTED_VARIABLES]: userSelectedVariables,
      [FormulaField.USER_DESELECTED_VARIABLES]: userDeselectedVariables
    };
  }

  clone (featureModel) {
    const clonedConfiguration = new Configuration(featureModel === this.getModel() ? Common.generateUniqueID() : this.getId(), featureModel === this.getModel() ? `${this.getName()} (cloned)` : this.getName(), featureModel, this.getMode());

    const clonedDecisions = new Map();
    for (const [feature, decision] of this.decisions) {
      clonedDecisions.set(featureModel.getFeatures().get(feature.getId()), decision);
    }
    clonedConfiguration._setDecisions(clonedDecisions, this.getStatus());

    return clonedConfiguration;
  }

  toString () {
    return this.getName();
  }

  _onModification (modification) {
    if (this.model) {
      this.model._onModification(modification);
    }

    super._onModification(modification);
  }
}

Configuration.CHANGED_DECISION = 'GLENCOE_CONFIGURATION_CHANGED_DECISION';
Configuration.CREATED = 'GLENCOE_CONFIGURATION_CREATED';

module.exports = Configuration;
