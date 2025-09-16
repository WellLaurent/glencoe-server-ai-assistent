const FeatureModel = require('../model/FeatureModel');
const Issue = require('./Issue');
const IssueLevel = require('./IssueLevel');

class IssueDetector {
  constructor (model = null) {
    this.setModel(model);
  }

  getModel () {
    return this.model;
  }

  setModel (value) {
    if (value && !(value instanceof FeatureModel)) {
      throw new TypeError("Argument 'value' must be of type 'FeatureModel'");
    }
    this.model = value;
  }

  getId () {
    return this.constructor.name;
  }

  getName (defaultValue = null) {
    return typeof window === 'object' && typeof window.t === 'function' ? window.t(`issue.${this.constructor.name}.name`) : (defaultValue || this.constructor.name);
  }

  getDescription (identifier, defaultValue = null) {
    return typeof window === 'object' && typeof window.t === 'function' ? window.t(`issue.${this.constructor.name}.description`, { identifier }) : (defaultValue || this.constructor.name);
  }

  getLevel () {
    return IssueLevel.WARNING;
  }

  getIssues () {
    return this._getAffectedFeatures().map(feature => new Issue(this, feature));
  }

  _getAffectedFeatures () {
    return [];
  }
}

module.exports = IssueDetector;
