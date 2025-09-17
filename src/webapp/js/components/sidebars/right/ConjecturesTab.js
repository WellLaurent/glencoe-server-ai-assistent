const glencoe = require('../../../../../lib/glencoe-lib');
const Event = glencoe.Event;
const Feature = glencoe.Feature;
const FeatureModel = glencoe.FeatureModel;

const ConjectureList = require('./ConjectureList');
const IconLabelButton = require('../../IconLabelButton');
const SideBarTab = require('../SideBarTab');

class ConjecturesTab extends SideBarTab {
  constructor () {
    super('Conjectures', 'contact_support', t('Analysis.CONJECTURES'));

    this.model = null;

    this.buildChildren();
  }

  buildChildren () {
    super.buildChildren();

    this.addCreateButton();
    this.addConjectureList();
  }

  addCreateButton () {
    this.element.appendChild(new IconLabelButton('add', t('CreateConjectureButton.text'), t('CreateConjectureButton.hint')).on(IconLabelButton.CLICK, () => {
      Event.emit('conjecture.create');
    }).getElement());
  }

  addConjectureList () {
    this.conjectureList = new ConjectureList(this.model);
    this.element.appendChild(this.conjectureList.getElement());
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

    this.conjectureList.highlight(value && (conjecture => conjecture.getFeatures().has(value)));
  }
}

module.exports = ConjecturesTab;
