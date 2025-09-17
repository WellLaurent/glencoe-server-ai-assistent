const glencoe = require('../../../../../lib/glencoe-lib');
const Feature = glencoe.Feature;
const FeatureModel = glencoe.FeatureModel;

const FeatureList = require('./FeatureList');
const SideBarTab = require('../SideBarTab');

class FeaturesTab extends SideBarTab {
  constructor () {
    super('Features', 'format_list_bulleted', t('Features'));

    this.model = null;

    this.buildChildren();
  }

  buildChildren () {
    super.buildChildren();

    this.addFeatureList();
  }

  addFeatureList () {
    this.featureList = new FeatureList(this.model);
    this.element.appendChild(this.featureList.getElement());
  }

  setModel (value) {
    if (value && !(value instanceof FeatureModel)) {
      throw new TypeError("Argument 'value' must be of type 'FeatureModel'");
    }

    this.model = value;

    this.update();
  }

  setFeature (value) {
    if (value && !(value instanceof Feature)) {
      throw new TypeError("Argument 'value' must be of type 'Feature'");
    }

    this.featureList.highlight(value && (feature => feature === value));
  }
}

module.exports = FeaturesTab;
