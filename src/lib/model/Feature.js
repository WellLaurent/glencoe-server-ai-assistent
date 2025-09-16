const Common = require('../Common');
const FeatureType = require('./FeatureType');
const FormulaField = require('../formula/FormulaField');
const Model = require('./Model');
const ModificationType = require('./ModificationType');

const PATH_SEPARATOR = '\\';

class Feature extends Model {
  constructor (id, name, optional = true, type = FeatureType.FEATURE) {
    super(id);

    this.setName(name);
    this.setIsOptional(optional);
    this.setType(type);
    this.setCardinalities(null, null);
    this.setNote('');

    this.model = null;
    this.depth = 0;
    this.parent = null;
    this.children = [];
  }

  getName () {
    return this.name;
  }

  setName (value) {
    this._checkLock();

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
        type: ModificationType.CHANGED_FEATURE_NAME,
        feature: this,
        nameBefore: this.name,
        nameAfter: value
      };

      this.name = value;

      this._onModification(modification);
    }
  }

  getDistinctName () {
    return this.model ? this.model.getDistinctFeatureName(this) : this.getName();
  }

  getPath () {
    let path = this.getName();
    if (this.parent) {
      path = `${this.parent.getPath()}${PATH_SEPARATOR}${path}`;
    }
    return path;
  }

  getHint () {
    let hint = this.getName();

    if (this.isOptional()) {
      hint += ' [optional]';
    } else {
      hint += ' [mandatory]';
    }

    if (this.isFalseOptional()) {
      hint += ' [false-optional]';
    }
    if (this.isCommon()) {
      hint += ' [common]';
    }
    if (this.isUnique()) {
      hint += ' [unique]';
    }
    if (this.isDead()) {
      hint += ' [dead]';
    }

    const note = this.getNote();
    if (note.length > 0) {
      hint += `\n${note}`;
    }

    return hint;
  }

  isMandatory () {
    return !this.optional;
  }

  isOptional () {
    return this.optional;
  }

  setIsOptional (value) {
    this._checkLock();

    if (typeof value !== 'boolean') {
      throw new TypeError("Argument 'value' must be of type 'boolean'");
    }

    if (value !== this.optional) {
      const modification = {
        type: ModificationType.CHANGED_FEATURE_IS_OPTIONAL,
        feature: this,
        isOptionalBefore: this.optional,
        isOptionalAfter: value
      };

      this.optional = value;

      this._onModification(modification);
    }
  }

  isFalseOptional () {
    const falseOptionalFeatures = this.getModel() && this.getModel().getFalseOptionalFeatures();
    return falseOptionalFeatures && falseOptionalFeatures.includes(this);
  }

  isCommon () {
    const commonFeatures = this.getModel() && this.getModel().getCommonFeatures();
    return commonFeatures && commonFeatures.includes(this);
  }

  isUnique () {
    const uniqueFeatures = this.getModel() && this.getModel().getUniqueFeatures();
    return uniqueFeatures && uniqueFeatures.includes(this);
  }

  isDead () {
    const deadFeatures = this.getModel() && this.getModel().getDeadFeatures();
    return deadFeatures && deadFeatures.includes(this);
  }

  getType () {
    return this.type;
  }

  setType (value) {
    this._checkLock();

    if (value && !Object.values(FeatureType).includes(value)) {
      throw new TypeError("Argument 'value' must be of type 'FeatureType'");
    }

    if (value !== this.type) {
      const modification = {
        type: ModificationType.CHANGED_FEATURE_TYPE,
        feature: this,
        typeBefore: this.type,
        typeAfter: value
      };

      this.type = value;

      this._onModification(modification);
    }
  }

  getMinimal () {
    return this.minimal;
  }

  getMaximal () {
    return this.maximal;
  }

  setCardinalities (minimal, maximal) {
    this._checkLock();

    if ((minimal === null && maximal !== null) || (maximal === null && minimal !== null)) {
      throw new Error('Minimal and Maximal must be set either both null or both not null');
    }

    if (!(minimal === null && maximal === null)) {
      if (!Common.isPositiveInteger(minimal)) {
        throw new TypeError('Minimal must be a positive integer');
      }

      if (!Common.isPositiveInteger(maximal)) {
        throw new TypeError('Maximal must be a positive integer');
      }

      if (minimal > maximal) {
        throw new Error(typeof window === 'object' && typeof window.t === 'function' ? window.t('MinimalEqualOrLessThanMaximal') : 'Minimal must be equal to or less than maximal');
      }
    }

    if (minimal !== this.minimal || maximal !== this.maximal) {
      const modification = {
        type: ModificationType.CHANGED_FEATURE_CARDINALITIES,
        feature: this,
        minimalBefore: this.minimal,
        minimalAfter: minimal,
        maximalBefore: this.maximal,
        maximalAfter: maximal
      };

      this.minimal = minimal;
      this.maximal = maximal;

      this._onModification(modification);
    }
  }

  getNote () {
    return this.note;
  }

  setNote (value) {
    this._checkLock();

    if (typeof value !== 'string') {
      throw new TypeError("Argument 'value' must be of type 'string'");
    }

    value = value.trim();

    if (value !== this.note) {
      const modification = {
        type: ModificationType.CHANGED_FEATURE_NOTE,
        feature: this,
        noteBefore: this.note,
        noteAfter: value
      };

      this.note = value;

      this._onModification(modification);
    }
  }

  getModel () {
    return this.model;
  }

  getIndex () {
    if (this.model) {
      const variables = this.model.getFormula(FormulaField.VARIABLES);
      return variables.indexOf(this.getId());
    } else {
      return null;
    }
  }

  getDepth () {
    return this.depth;
  }

  getParent () {
    return this.parent;
  }

  isParent (feature, indirect = false) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    if (indirect) {
      let parentFeature = this.getParent();
      while (parentFeature) {
        if (feature === parentFeature) {
          return true;
        }
        parentFeature = parentFeature.getParent();
      }
      return false;
    } else {
      return feature === this.getParent();
    }
  }

  getChildren () {
    return this.children;
  }

  getChildCount () {
    return this.getChildren().length;
  }

  getOptionalChildCount () {
    return this.getChildren().filter(child => child.isOptional()).length;
  }

  getMandatoryChildCount () {
    return this.getChildren().filter(child => child.isMandatory()).length;
  }

  hasChildren () {
    return this.getChildCount() > 0;
  }

  getChild (childIndex) {
    if (childIndex < 0) {
      throw new Error("Argument 'childIndex' must be equal or greather than 0");
    }
    if (childIndex >= this.children.length) {
      throw new Error("Argument 'childIndex' must be less than Feature.getChildCount()");
    }

    return this.getChildren()[childIndex];
  }

  isChild (feature) {
    if (!(feature instanceof Feature)) {
      throw new TypeError("Argument 'feature' must be of type 'Feature'");
    }

    return this.getChildren().hasOwnProperty(feature.getId()); // eslint-disable-line no-prototype-builtins
  }

  addChild (child, childIndex = null) {
    this._checkLock();

    if (!(child instanceof Feature)) {
      throw new TypeError("Argument 'child' must be of type 'Feature'");
    }

    if (this.isChild(child)) {
      throw new Error(`Feature '${child.getId()}' is already a child of the feature`);
    }

    if (childIndex > this.children.length) {
      throw new Error("Argument 'childIndex' must be less than Feature.getChildCount()");
    }

    const modification = {
      type: ModificationType.ADDED_CHILD_FEATURE,
      feature: this,
      childFeature: child,
      childIndex
    };

    child.model = this.model;
    child.depth = this.depth + 1;
    child.parent = this;

    if (childIndex !== null) {
      this.children.splice(childIndex, 0, child);
    } else {
      this.children.push(child);
    }

    this._onModification(modification);

    return this.children.indexOf(child);
  }

  removeChild (child) {
    this._checkLock();

    if (!(child instanceof Feature)) {
      throw new TypeError("Argument 'child' must be of type 'Feature'");
    }

    const childIndex = this.children.indexOf(child);
    if (childIndex === -1) {
      throw new Error(`Feature '${child.getId()}' must be a child of the feature`);
    }

    const modification = {
      type: ModificationType.REMOVED_CHILD_FEATURE,
      feature: this,
      childFeature: this.children[childIndex],
      childIndex
    };

    this.children.splice(childIndex, 1);

    child.model = null;
    child.depth = 0;
    child.parent = null;

    this._onModification(modification);
  }

  getDescendants () {
    const descendants = new Set();

    const queue = [];
    let currentFeature = null;

    queue.push(this);
    while (queue.length > 0) {
      currentFeature = queue.shift();
      if (currentFeature) {
        descendants.add(currentFeature);
        for (const childFeature of currentFeature.getChildren()) {
          queue.push(childFeature);
        }
      }
    }

    return descendants;
  }

  clone (parentFeature = null) {
    const clonedFeature = new Feature(this.getId(), this.getName(), this.isOptional(), this.getType());

    if (clonedFeature.getType() === FeatureType.GENOR) {
      clonedFeature.setCardinalities(this.getMinimal(), this.getMaximal());
    }

    if (parentFeature) {
      parentFeature.addChild(clonedFeature);
    }

    for (const childFeature of this.getChildren()) {
      childFeature.clone(clonedFeature);
    }

    return clonedFeature;
  }

  toString () {
    return this.getDistinctName();
  }

  _getInvalidCharacters () {
    return super._getInvalidCharacters().concat([PATH_SEPARATOR]);
  }

  _checkLock () {
    if (this.model && this.model.isLocked()) {
      throw new Error(typeof window === 'object' && typeof window.t === 'function' ? window.t('FeatureModelLocked') : 'Feature model is locked');
    }
  }

  _onModification (modification) {
    if (this.model) {
      this.model.invalidate();
      this.model._onModification(modification);
    }

    super._onModification(modification);
  }
}

module.exports = Feature;
