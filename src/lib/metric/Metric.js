const Feature = require('../model/Feature');
const FeatureModel = require('../model/FeatureModel');

class Metric {
  constructor () {
    this.setModel(null);
    this.setFeature(null);
  }

  getId () {
    return this.constructor.name;
  }

  getName (defaultValue = null) {
    return typeof window === 'object' && typeof window.t === 'function' ? window.t(`metric.${this.constructor.name}.name`) : (defaultValue || this.constructor.name);
  }

  getDescription (defaultValue = null) {
    return typeof window === 'object' && typeof window.t === 'function' ? window.t(`metric.${this.constructor.name}.description`) : (defaultValue || this.constructor.name);
  }

  getValue () {
    return null;
  }

  getModel () {
    return this.model;
  }

  setModel (value) {
    if (value && !(value instanceof FeatureModel)) {
      throw new TypeError("Argument 'value' must be of type 'FeatureModel'");
    }
    this.model = value;

    this.setFeature(null);
  }

  getFeature () {
    return this.feature;
  }

  setFeature (value) {
    if (value && !(value instanceof Feature)) {
      throw new TypeError("Argument 'value' must be of type 'Feature'");
    }
    this.feature = value;

    if (this.getFeature() && (!this.getModel() || this.getModel().getId() !== this.getFeature().getModel().getId())) {
      this.setModel(this.getFeature().getModel());
    }
  }
}

module.exports = Metric;
