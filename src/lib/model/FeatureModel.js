const Common = require('../Common');
const Configuration = require('./Configuration');
const ConfigurationMode = require('./ConfigurationMode');
const Conjecture = require('./Conjecture');
const Constraint = require('./Constraint');
const Event = require('../Event');
const Feature = require('./Feature');
const FeatureType = require('./FeatureType');
const FormulaeBuilder = require('../formula/FormulaeBuilder');
const FormulaField = require('../formula/FormulaField');
const Model = require('./Model');
const ModificationType = require('./ModificationType');

const ALLOWED_MODIFICATIONS_WHILE_LOCKED = [
  ModificationType.ADDED_CONFIGURATION,
  ModificationType.ADDED_CONJECTURE,
  ModificationType.CHANGED_CONFIGURATION_DECISION,
  ModificationType.CHANGED_CONFIGURATION_NAME,
  ModificationType.CHANGED_FEATURE_MODEL_NAME,
  ModificationType.REMOVED_CONFIGURATIONS,
  ModificationType.REMOVED_CONJECTURE,
  ModificationType.UPDATED_CONJECTURE
];

class FeatureModel extends Model {
  constructor (id, name, root) {
    super(id);

    this.modifications = [];
    this.mute();

    this.undoStack = [];
    this.redoStack = [];
    this.undoing = false;
    this.redoing = false;

    this.setName(name);

    if (!(root instanceof Feature)) {
      throw new TypeError("Argument 'root' must be of type 'Feature'");
    }
    this.root = root;
    this.root.setIsOptional(false);

    this.height = 0;

    this.constraints = new Map();
    this.conjectures = new Map();
    this.configurations = new Map();

    this.invalidate();
    this._updateFeatures();

    this.unlock();

    this.unmute();
  }

  /* #region  FEATURE MODEL */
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
        type: ModificationType.CHANGED_FEATURE_MODEL_NAME,
        featureModel: this,
        nameBefore: this.name,
        nameAfter: value
      };

      this.name = value;

      this._onModification(modification);
    }
  }

  getRoot () {
    return this.root;
  }

  getHeight () {
    this._updateFeatures();

    return this.height;
  }

  containsGENORGroup () {
    this._updateFeatures();

    return this.containsGENOR;
  }

  containsAllFeatures (features) {
    return Array.from(features).every(feature => this.containsFeature(feature));
  }

  containsFeature (feature) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    return this.getFeatures().has(feature.getId());
  }

  getFeature (featureId) {
    return this.getFeatures().get(featureId);
  }

  getFeatures () {
    this._updateFeatures();

    return this.features;
  }

  getDistinctFeatureName (feature) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    if (!this.containsFeature(feature)) {
      throw new Error(`Feature '${feature.getId()}' must be a part of the feature model`);
    }

    this._updateFeatures();

    return this.distinctFeatureNames.get(feature.getId());
  }

  getFeatureByIndex (index) {
    const variables = this.getFormula(FormulaField.VARIABLES);
    return this.getFeature(variables[index]);
  }

  getFeatureByName (distinctFeatureName) {
    this._updateFeatures();

    return this.featuresByDistinctName.get(distinctFeatureName);
  }

  removeFeature (feature) {
    this._checkLock();

    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    if (feature === this.root) {
      throw new Error("Feature may not be the feature model's root");
    }

    if (!this.containsFeature(feature)) {
      throw new Error(`Feature '${feature.getId()}' must be a part of the feature model`);
    }

    this._removeSubTree(feature);
  }

  _removeSubTree (feature) {
    const parentFeature = feature.getParent();

    this.mute(true);

    const featuresInSubTree = feature.getDescendants();
    featuresInSubTree.add(feature);

    for (const featureInSubTree of featuresInSubTree) {
      for (const constraintOfFeatureInSubTree of this.getConstraints(featureInSubTree)) {
        this.removeConstraint(constraintOfFeatureInSubTree);
      }

      for (const conjectureOfFeatureInSubTree of this.getConjectures(featureInSubTree)) {
        this.removeConjecture(conjectureOfFeatureInSubTree);
      }
    }

    parentFeature.removeChild(feature);

    this._invalidateFeatures();
    this._invalidateFormulae();

    this.unmute();
  }

  getConstraint (constraintId) {
    return this.constraints.get(constraintId);
  }

  getSimpleConstraints (feature = null) {
    return this.getConstraints(feature).filter(constraint => constraint.isSimpleConstraint());
  }

  getExcludesConstraints (feature = null) {
    return this.getConstraints(feature).filter(constraint => constraint.isExcludesConstraint());
  }

  getImpliesConstraints (feature = null) {
    return this.getConstraints(feature).filter(constraint => constraint.isImpliesConstraint());
  }

  getAdvancedConstraints (feature = null) {
    return this.getConstraints(feature).filter(constraint => !constraint.isSimpleConstraint());
  }

  getConstraints (feature = null) {
    if (feature && !(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    let result = Array.from(this.constraints.values());
    if (feature) {
      result = result.filter(constraint => constraint.getFeatures().has(feature));
    }
    return result;
  }

  addConstraint (constraint) {
    this._checkLock();

    if (!(constraint instanceof Constraint)) {
      throw new TypeError("Argument 'constraint' must be of type 'Constraint'");
    }

    if (this.constraints.has(constraint.getId())) {
      throw new Error(`Constraint '${constraint.getId()}' already exists`);
    }

    if (!this.containsAllFeatures(constraint.getFeatures())) {
      throw new Error(`Each feature of constraint '${constraint.getId()}' must be part of the feature model`);
    }

    if (constraint.isInvalidSimpleConstraint()) {
      throw new Error(typeof window === 'object' && typeof window.t === 'function' ? window.t('ConstraintNotLinkItself') : 'A simple constraint must not link a feature to itself');
    }

    const modification = {
      type: ModificationType.ADDED_CONSTRAINT,
      featureModel: this,
      constraint
    };

    this.constraints.set(constraint.getId(), constraint);

    this._invalidateFormulae();

    this._onModification(modification);
  }

  removeConstraint (constraint) {
    this._checkLock();

    if (!(constraint instanceof Constraint)) {
      throw new TypeError("Argument 'constraint' must be of type 'Constraint'");
    }

    if (!this.constraints.has(constraint.getId())) {
      throw new Error("Argument 'constraint' must be a part of the feature model");
    }

    const modification = {
      type: ModificationType.REMOVED_CONSTRAINT,
      featureModel: this,
      constraint
    };

    this.constraints.delete(constraint.getId());

    this._invalidateFormulae();

    this._onModification(modification);
  }

  updateConstraint (constraint, term) {
    if (!(constraint instanceof Constraint)) {
      throw new TypeError("Argument 'constraint' must be of type 'Constraint'");
    }

    if (!this.constraints.has(constraint.getId())) {
      throw new Error("Argument 'constraint' must be a part of the feature model");
    }

    if (!this.containsAllFeatures(Constraint.collectFeaturesInTerm(term))) {
      throw new Error('Each feature in term must be part of the feature model');
    }

    if (constraint.getTerm().toString() !== term.toString()) {
      const modification = {
        type: ModificationType.UPDATED_CONSTRAINT,
        featureModel: this,
        constraint,
        termBefore: constraint.getTerm(),
        termAfter: term
      };

      constraint._setTerm(term);

      this._invalidateFormulae();

      this._onModification(modification);
    }
  }

  getConjecture (conjectureId) {
    return this.conjectures.get(conjectureId);
  }

  getConjectures (feature = null) {
    if (feature && !(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    let result = Array.from(this.conjectures.values());
    if (feature) {
      result = result.filter(conjecture => conjecture.getFeatures().has(feature));
    }
    return result;
  }

  addConjecture (conjecture) {
    if (!(conjecture instanceof Conjecture)) {
      throw new TypeError("Argument 'conjecture' must be of type 'Conjecture'");
    }

    if (this.conjectures.has(conjecture.getId())) {
      throw new Error(`Conjecture '${conjecture.getId()}' already exists`);
    }

    if (!this.containsAllFeatures(conjecture.getFeatures())) {
      throw new Error(`Each feature of conjecture '${conjecture.getId()}' must be part of the feature model`);
    }

    const modification = {
      type: ModificationType.ADDED_CONJECTURE,
      featureModel: this,
      conjecture
    };

    this.conjectures.set(conjecture.getId(), conjecture);

    this._invalidateFormulae();

    this._onModification(modification);
  }

  removeConjecture (conjecture) {
    if (!(conjecture instanceof Conjecture)) {
      throw new TypeError("Argument 'conjecture' must be of type 'Conjecture'");
    }

    if (!this.conjectures.has(conjecture.getId())) {
      throw new Error("Argument 'conjecture' must be a part of the feature model");
    }

    const modification = {
      type: ModificationType.REMOVED_CONJECTURE,
      featureModel: this,
      conjecture
    };

    this.conjectures.delete(conjecture.getId());

    this._invalidateFormulae();

    this._onModification(modification);
  }

  updateConjecture (conjecture, term) {
    if (!(conjecture instanceof Conjecture)) {
      throw new TypeError("Argument 'conjecture' must be of type 'Conjecture'");
    }

    if (!this.conjectures.has(conjecture.getId())) {
      throw new Error("Argument 'conjecture' must be a part of the feature model");
    }

    if (!this.containsAllFeatures(Conjecture.collectFeaturesInTerm(term))) {
      throw new Error('Each feature in term must be part of the feature model');
    }

    if (conjecture.getTerm().toString() !== term.toString()) {
      const modification = {
        type: ModificationType.UPDATED_CONJECTURE,
        featureModel: this,
        conjecture,
        termBefore: conjecture.getTerm(),
        termAfter: term
      };

      conjecture._setTerm(term);

      this._invalidateFormulae();

      this._onModification(modification);
    }
  }

  getConfigurations () {
    return Array.from(this.configurations.values());
  }

  getConfiguration (id) {
    if (!this.configurations.has(id)) {
      throw new Error(`Configuration '${id}' does not exist`);
    }
    return this.configurations.get(id);
  }

  createConfiguration (configurationMode = ConfigurationMode.AUTOMATIC) {
    const id = Common.generateUniqueID();
    const configuration = new Configuration(id, `${this.getName()} ${Common.hash(id)}`, this, configurationMode);
    this.addConfiguration(configuration);
    return configuration;
  }

  addConfiguration (configuration) {
    if (!(configuration instanceof Configuration)) {
      throw new TypeError("Argument 'configuration' must be of type 'Configuration'");
    }

    const id = configuration.getId();
    if (this.configurations.has(id)) {
      throw new Error(`Configuration '${id}' already exists`);
    }

    if (this.configurations.size === 0) {
      this.lock();
    }

    this.configurations.set(id, configuration);

    const modification = {
      type: ModificationType.ADDED_CONFIGURATION,
      featureModel: this,
      configuration
    };

    this._onModification(modification);
  }

  removeConfiguration (configuration) {
    if (!this.configurations.has(configuration.getId())) {
      throw new Error("Argument 'configuration' must be a part of the feature model");
    }

    this.configurations.delete(configuration.getId());

    if (this.configurations.size === 0) {
      this.unlock();
    }

    const modification = {
      type: ModificationType.REMOVED_CONFIGURATIONS,
      featureModel: this,
      configurations: [configuration]
    };

    this._onModification(modification);
  }

  removeAllConfigurations () {
    if (this.configurations.size > 0) {
      const modification = {
        type: ModificationType.REMOVED_CONFIGURATIONS,
        featureModel: this,
        configurations: Array.from(this.configurations.values())
      };

      this.configurations.clear();
      this.unlock();

      this._onModification(modification);
    }
  }

  isConsistent () {
    return this.consistency;
  }

  setIsConsistent (value) {
    if (value && typeof value !== 'boolean') {
      throw new TypeError("Argument 'value' must be of type 'boolean'");
    }
    this.consistency = value;
  }

  getOptionalFeatures () {
    return Array.from(this.getFeatures().values()).filter(feature => feature.isOptional());
  }

  getFalseOptionalFeatures () {
    return this.commonFeatures ? this.getOptionalFeatures().filter(feature => this.commonFeatures.includes(feature)) : null;
  }

  getCommonFeatures () {
    return this.commonFeatures;
  }

  setCommonFeatures (value) {
    if (value && !Array.isArray(value)) {
      throw new TypeError("Argument 'value' must be of type 'Array'");
    }
    this.commonFeatures = value ? value.map(featureId => this.getFeature(featureId)).filter(feature => feature !== null) : null;
  }

  getUniqueFeatures () {
    return this.uniqueFeatures;
  }

  setUniqueFeatures (value) {
    if (value && !Array.isArray(value)) {
      throw new TypeError("Argument 'value' must be of type 'Array'");
    }
    this.uniqueFeatures = value ? value.map(featureId => this.getFeature(featureId)).filter(feature => feature !== null) : null;
  }

  getDeadFeatures () {
    return this.deadFeatures;
  }

  setDeadFeatures (value) {
    if (value && !Array.isArray(value)) {
      throw new TypeError("Argument 'value' must be of type 'Array'");
    }
    this.deadFeatures = value ? value.map(featureId => this.getFeature(featureId)).filter(feature => feature !== null) : null;
  }

  getVariantFeatures () {
    return this.commonFeatures && this.deadFeatures ? Array.from(this.getFeatures().values()).filter(feature => !(this.commonFeatures.includes(feature) || this.deadFeatures.includes(feature))) : null;
  }

  getAtomicSets () {
    return this.atomicSets;
  }

  setAtomicSets (value) {
    if (value && !Array.isArray(value)) {
      throw new TypeError("Argument 'value' must be of type 'Array'");
    }
    this.atomicSets = value ? value.map(set => set.map(featureId => this.getFeature(featureId))) : null;
  }

  getPossibleConfigurations () {
    return this.possibleConfigurations;
  }

  setPossibleConfigurations (value) {
    if (value !== null && !Common.isNaturalNumber(value)) {
      throw new TypeError("Argument 'value' must be a non-negative integer");
    }
    this.possibleConfigurations = value;
  }

  getCommonality (feature) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    if (!this.containsFeature(feature)) {
      throw new Error(`Feature '${feature.getId()}' must be a part of the feature model`);
    }

    return this.getCommonalities() && this.getCommonalities()[feature.getId()];
  }

  getCommonalities () {
    return this.commonalities;
  }

  setCommonalities (value) {
    this.commonalities = value;
  }

  getFormula (formulaField) {
    if (!Object.values(FormulaField).includes(formulaField)) {
      throw new TypeError("Argument 'formulaField' must be of type 'FormulaField'");
    }
    return this.getFormulae()[formulaField];
  }

  getFormulae () {
    this._updateFeatures();
    this._updateFormulae();

    return this.formulae;
  }

  _updateFeatures () {
    if (this.featuresInvalidated) {
      let currentFeature = null;
      const queue = [];

      this.features = new Map();

      const featuresByName = new Map();
      const featuresByPath = new Map();
      this.featuresByDistinctName = new Map();
      this.distinctFeatureNames = new Map();

      this.containsGENOR = false;

      queue.push(this.root);
      while (queue.length > 0) {
        currentFeature = queue.shift();
        if (currentFeature) {
          const currentFeatureId = currentFeature.getId();

          if (this.features.has(currentFeatureId)) {
            throw new Error(`Feature '${currentFeatureId}' already exists`);
          }

          this.features.set(currentFeatureId, currentFeature);
          currentFeature.model = this;

          const currentFeatureName = currentFeature.getName();
          if (!featuresByName.has(currentFeatureName)) {
            featuresByName.set(currentFeatureName, [currentFeature]);
          } else {
            featuresByName.get(currentFeatureName).push(currentFeature);
          }

          if (currentFeature.getType() === FeatureType.GENOR && !(currentFeature.getMinimal() === 1 && currentFeature.getMaximal() === 1) && !(currentFeature.getMinimal() === 1 && currentFeature.getMaximal() === currentFeature.getChildCount())) {
            this.containsGENOR = true;
          }

          for (const childFeature of currentFeature.getChildren()) {
            this.height = Math.max(this.height, childFeature.getDepth());
            queue.push(childFeature);
          }
        }
      }

      // use path as distinctive name for features with non-unique names
      for (const [name, features] of featuresByName) {
        if (features.length > 1) {
          features.forEach(feature => {
            const path = feature.getPath();
            if (!featuresByPath.has(path)) {
              featuresByPath.set(path, [feature]);
            } else {
              featuresByPath.get(path).push(feature);
            }
          });
        } else {
          // store unique names
          const feature = features[0];
          this.featuresByDistinctName.set(name, feature);
          this.distinctFeatureNames.set(feature.getId(), name);
        }
      }

      // add sequential number to path if even the path is non-unique
      for (const [name, features] of featuresByPath) {
        if (features.length > 1) {
          for (let i = 0, n = features.length; i < n; i++) {
            const feature = features[i];
            const pathWithNumber = `${name} (${i + 1})`;
            this.featuresByDistinctName.set(pathWithNumber, feature);
            this.distinctFeatureNames.set(feature.getId(), pathWithNumber);
          }
        } else {
          // store unique paths
          const feature = features[0];
          this.featuresByDistinctName.set(name, feature);
          this.distinctFeatureNames.set(feature.getId(), name);
        }
      }

      this.featuresInvalidated = false;
    }
  }

  _updateFormulae () {
    if (this.formulaeInvalidated) {
      this.formulae = new FormulaeBuilder(this).getFormulae();

      this.formulaeInvalidated = false;
    }
  }

  clone () {
    const clonedFeatureModel = new FeatureModel(Common.generateUniqueID(), `${this.getName()} (cloned)`, this.getRoot().clone());

    clonedFeatureModel.mute();

    for (const constraint of this.getConstraints()) {
      clonedFeatureModel.addConstraint(constraint.clone(clonedFeatureModel));
    }
    for (const conjecture of this.getConjectures()) {
      clonedFeatureModel.addConjecture(conjecture.clone(clonedFeatureModel));
    }
    for (const configuration of this.getConfigurations()) {
      clonedFeatureModel.addConfiguration(configuration.clone(clonedFeatureModel));
    }

    clonedFeatureModel.invalidate();

    clonedFeatureModel.unmute();

    Event.emit(FeatureModel.CLONED, clonedFeatureModel);

    return clonedFeatureModel;
  }

  toString () {
    return this.getName();
  }
  /* #endregion */

  /* #region  INVALIDATION */
  invalidate () {
    this._invalidateFeatures(false);
    this._invalidateFormulae(false);

    this._onInvalidation();
  }

  _invalidateFeatures (callHook = true) {
    this.featuresInvalidated = true;

    if (callHook) {
      this._onInvalidation();
    }
  }

  _invalidateFormulae (callHook = true) {
    this.formulaeInvalidated = true;

    if (callHook) {
      this._onInvalidation();
    }
  }

  _onInvalidation () {
    this.setIsConsistent(null);
    this.setCommonFeatures(null);
    this.setUniqueFeatures(null);
    this.setDeadFeatures(null);
    this.setAtomicSets(null);
    this.setPossibleConfigurations(null);
    this.setCommonalities(null);

    this.conjectures.forEach(conjecture => { conjecture.setStatus(null); });
  }
  /* #endregion */

  /* #region  LOCKING */
  _checkLock (modification = null) {
    const isException = modification && ALLOWED_MODIFICATIONS_WHILE_LOCKED.includes(modification.type);

    if (this.isLocked() && !isException) {
      throw new Error(typeof window === 'object' && typeof window.t === 'function' ? window.t('FeatureModelLocked') : 'Feature model is locked');
    }
  }

  isLocked () {
    return this.locked;
  }

  lock () {
    this.locked = true;

    Event.emit(FeatureModel.LOCKED, this);
  }

  unlock () {
    this.locked = false;

    Event.emit(FeatureModel.UNLOCKED, this);
  }
  /* #endregion */

  /* #region  UNDO/REDO */
  reset () {
    this.undoing = true;
    this.mute();

    while (this.undoStack.length > 0) {
      const lastModifications = this.undoStack.pop();
      for (let i = lastModifications.length - 1; i >= 0; i--) {
        this._undo(lastModifications[i], false);
      }
    }

    this.unmute();
    this.undoing = false;

    this._emitModificationEvents();
  }

  undo () {
    if (this.canUndo()) {
      this.undoing = true;
      this.mute(true);

      const lastModifications = this.undoStack.pop();
      this.redoStack.push(lastModifications);

      for (let i = lastModifications.length - 1; i >= 0; i--) {
        this._undo(lastModifications[i]);
      }

      this.unmute();
      this.undoing = false;
    }
  }

  canUndo () {
    return this.undoStack.length > 0;
  }

  _undo (modification) {
    this._checkLock(modification);

    if (modification.featureModel && modification.featureModel !== this) {
      throw new Error('Unable to undo modifications applied to another feature model');
    }

    switch (modification.type) {
      case ModificationType.ADDED_CHILD_FEATURE:
        modification.feature.removeChild(modification.childFeature);
        break;
      case ModificationType.ADDED_CONFIGURATION:
        this.removeConfiguration(modification.configuration);
        break;
      case ModificationType.ADDED_CONJECTURE:
        this.removeConjecture(modification.conjecture);
        break;
      case ModificationType.ADDED_CONSTRAINT:
        this.removeConstraint(modification.constraint);
        break;
      case ModificationType.CHANGED_CONFIGURATION_DECISION:
        modification.configuration.setUserDecision(modification.feature, modification.decisionBefore);
        break;
      case ModificationType.CHANGED_CONFIGURATION_NAME:
        modification.configuration.setName(modification.nameBefore);
        break;
      case ModificationType.CHANGED_FEATURE_CARDINALITIES:
        modification.feature.setCardinalities(modification.minimalBefore, modification.maximalBefore);
        break;
      case ModificationType.CHANGED_FEATURE_IS_OPTIONAL:
        modification.feature.setIsOptional(modification.isOptionalBefore);
        break;
      case ModificationType.CHANGED_FEATURE_MODEL_NAME:
        this.setName(modification.nameBefore);
        break;
      case ModificationType.CHANGED_FEATURE_NAME:
        modification.feature.setName(modification.nameBefore);
        break;
      case ModificationType.CHANGED_FEATURE_NOTE:
        modification.feature.setNote(modification.noteBefore);
        break;
      case ModificationType.CHANGED_FEATURE_TYPE:
        modification.feature.setType(modification.typeBefore);
        break;
      case ModificationType.REMOVED_CHILD_FEATURE:
        modification.feature.addChild(modification.childFeature, modification.childIndex);
        break;
      case ModificationType.REMOVED_CONFIGURATIONS:
        for (const configuration of modification.configurations) {
          this.addConfiguration(configuration);
        }
        break;
      case ModificationType.REMOVED_CONJECTURE:
        this.addConjecture(modification.conjecture);
        break;
      case ModificationType.REMOVED_CONSTRAINT:
        this.addConstraint(modification.constraint);
        break;
      case ModificationType.UPDATED_CONJECTURE:
        this.updateConjecture(modification.conjecture, modification.termBefore);
        break;
      case ModificationType.UPDATED_CONSTRAINT:
        this.updateConstraint(modification.constraint, modification.termBefore);
        break;
    }
  }

  redo () {
    if (this.canRedo()) {
      this.redoing = true;
      this.mute(true);

      const lastUndoneModifications = this.redoStack.pop();
      this.undoStack.push(lastUndoneModifications);

      for (let i = 0, n = lastUndoneModifications.length; i < n; i++) {
        this._redo(lastUndoneModifications[i]);
      }

      this.unmute();
      this.redoing = false;
    }
  }

  canRedo () {
    return this.redoStack.length > 0;
  }

  _redo (modification) {
    this._checkLock(modification);

    if (modification.featureModel && modification.featureModel !== this) {
      throw new Error('Unable to redo modifications applied to another feature model');
    }

    switch (modification.type) {
      case ModificationType.ADDED_CHILD_FEATURE:
        modification.feature.addChild(modification.childFeature, modification.childIndex);
        break;
      case ModificationType.ADDED_CONFIGURATION:
        this.addConfiguration(modification.configuration);
        break;
      case ModificationType.ADDED_CONJECTURE:
        this.addConjecture(modification.conjecture);
        break;
      case ModificationType.ADDED_CONSTRAINT:
        this.addConstraint(modification.constraint);
        break;
      case ModificationType.CHANGED_CONFIGURATION_DECISION:
        modification.configuration.setUserDecision(modification.feature, modification.decisionAfter);
        break;
      case ModificationType.CHANGED_CONFIGURATION_NAME:
        modification.configuration.setName(modification.nameAfter);
        break;
      case ModificationType.CHANGED_FEATURE_CARDINALITIES:
        modification.feature.setCardinalities(modification.minimalAfter, modification.maximalAfter);
        break;
      case ModificationType.CHANGED_FEATURE_IS_OPTIONAL:
        modification.feature.setIsOptional(modification.isOptionalAfter);
        break;
      case ModificationType.CHANGED_FEATURE_MODEL_NAME:
        this.setName(modification.nameAfter);
        break;
      case ModificationType.CHANGED_FEATURE_NAME:
        modification.feature.setName(modification.nameAfter);
        break;
      case ModificationType.CHANGED_FEATURE_NOTE:
        modification.feature.setNote(modification.noteAfter);
        break;
      case ModificationType.CHANGED_FEATURE_TYPE:
        modification.feature.setType(modification.typeAfter);
        break;
      case ModificationType.REMOVED_CHILD_FEATURE:
        modification.feature.removeChild(modification.childFeature);
        break;
      case ModificationType.REMOVED_CONFIGURATIONS:
        for (const configuration of modification.configurations) {
          this.removeConfiguration(configuration);
        }
        break;
      case ModificationType.REMOVED_CONJECTURE:
        this.removeConjecture(modification.conjecture);
        break;
      case ModificationType.REMOVED_CONSTRAINT:
        this.removeConstraint(modification.constraint);
        break;
      case ModificationType.UPDATED_CONJECTURE:
        this.updateConjecture(modification.conjecture, modification.termAfter);
        break;
      case ModificationType.UPDATED_CONSTRAINT:
        this.updateConstraint(modification.constraint, modification.termAfter);
        break;
    }
  }
  /* #endregion */

  /* #region  MODIFICATION HANDLING */
  mute (bufferModifications = false) {
    this.muted = true;
    this.buffering = bufferModifications;
  }

  unmute () {
    this.muted = false;

    if (this.buffering) {
      this._handleModifications(this._pullModifications());
    }

    this.buffering = false;
  }

  _onModification (modification) {
    if (!(this.undoing || this.redoing)) {
      this.redoStack.splice(0);
    }

    if (!this.muted || this.buffering) {
      this.modifications.push(modification);
    }

    if (!this.muted) {
      this._handleModifications(this._pullModifications());
    }
  }

  _pullModifications () {
    const modifications = this.modifications.slice(0);
    if (this.modifications.length > 0) {
      this.modifications.splice(0);
    }
    return modifications;
  }

  _handleModifications (modifications) {
    if (modifications.length > 0 && !this.muted) {
      if (!(this.undoing || this.redoing)) {
        this.undoStack.push(modifications);
      }
      this._emitModificationEvents(modifications);
    }
  }

  _emitModificationEvents (modifications = []) {
    Event.emit(FeatureModel.BEFORE_MODIFIED, this, modifications);
    Event.emit(FeatureModel.MODIFIED, this, modifications);
  }
  /* #endregion */
}

FeatureModel.BEFORE_MODIFIED = 'GLENCOE_FEATUREMODEL_BEFORE_MODIFIED';
FeatureModel.MODIFIED = 'GLENCOE_FEATUREMODEL_MODIFIED';
FeatureModel.CLONED = 'GLENCOE_FEATUREMODEL_CLONED';
FeatureModel.LOCKED = 'GLENCOE_FEATUREMODEL_LOCKED';
FeatureModel.UNLOCKED = 'GLENCOE_FEATUREMODEL_UNLOCKED';

module.exports = FeatureModel;
