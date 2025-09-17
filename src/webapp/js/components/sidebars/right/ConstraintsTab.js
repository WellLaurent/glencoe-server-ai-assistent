const glencoe = require('../../../../../lib/glencoe-lib');
const Event = glencoe.Event;
const Feature = glencoe.Feature;
const FeatureModel = glencoe.FeatureModel;

const AdvancedConstraintList = require('./AdvancedConstraintList');
const IconLabelButton = require('../../IconLabelButton');
const SideBarTab = require('../SideBarTab');
const SimpleConstraintList = require('./SimpleConstraintList');

class ConstraintsTab extends SideBarTab {
  constructor () {
    super('Constraints', 'settings_ethernet', t('Constraints'));

    this.model = null;

    this.buildChildren();
  }

  buildChildren () {
    super.buildChildren();

    this.appendCreateButtons();

    if (this.model && this.model.getSimpleConstraints().length) {
      this.addSimpleConstraintList();
    }

    if (this.model && this.model.getAdvancedConstraints().length) {
      this.addAdvancedConstraintList();
    }
  }

  appendCreateButtons () {
    this.appendCreateSimpleConstraintButton();
    this.appendCreateAdvancedConstraintButton();
  }

  appendCreateSimpleConstraintButton () {
    const button = new IconLabelButton('add', t('CreateSimpleConstraintButton.text'), t('CreateSimpleConstraintButton.hint')).on(IconLabelButton.CLICK, () => {
      Event.emit('constraint.simple.create');
    });
    button.setDisabled(!this.model || this.model.isLocked());
    this.element.appendChild(button.getElement());
  }

  appendCreateAdvancedConstraintButton () {
    const button = new IconLabelButton('add', t('CreateAdvancedConstraintButton.text'), t('CreateAdvancedConstraintButton.hint')).on(IconLabelButton.CLICK, () => {
      Event.emit('constraint.advanced.create');
    });
    button.setDisabled(!this.model || this.model.isLocked());
    this.element.appendChild(button.getElement());
  }

  addSimpleConstraintList () {
    this.appendTitle(t('SimpleConstraints'));

    this.simpleConstraintList = new SimpleConstraintList(this.model);
    this.element.appendChild(this.simpleConstraintList.getElement());
  }

  addAdvancedConstraintList () {
    this.appendTitle(t('AdvancedConstraints'));

    this.advancedConstraintList = new AdvancedConstraintList(this.model);
    this.element.appendChild(this.advancedConstraintList.getElement());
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

    this.simpleConstraintList.highlight(value && (simpleConstraint => {
      const term = simpleConstraint.getTerm();
      return value === term.getLeftOperand().getFeature() || value === term.getRightOperand().getFeature();
    }));

    if (this.advancedConstraintList) {
      this.advancedConstraintList.highlight(value && (advancedConstraint => advancedConstraint.getFeatures().has(value)));
    }
  }
}

module.exports = ConstraintsTab;
