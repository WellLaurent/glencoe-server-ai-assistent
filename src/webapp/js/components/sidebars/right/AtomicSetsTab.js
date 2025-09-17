const glencoe = require('../../../../../lib/glencoe-lib');
const Feature = glencoe.Feature;
const FeatureModel = glencoe.FeatureModel;

const AtomicSetsList = require('./AtomicSetsList');
const SideBarTab = require('../SideBarTab');

class AtomicSetsTab extends SideBarTab {
  constructor () {
    super('AtomicSets', 'group_work', t('Analysis.ATOMICSETS'));

    this.model = null;

    this.buildChildren();
  }

  buildChildren () {
    super.buildChildren();

    this.addAtomicSetsList();
  }

  addAtomicSetsList () {
    this.atomicSetsList = new AtomicSetsList(this.model);
    this.element.appendChild(this.atomicSetsList.getElement());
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

    this.atomicSetsList.highlight(value && (atomicSet => atomicSet.includes(value)));
  }
}

module.exports = AtomicSetsTab;
