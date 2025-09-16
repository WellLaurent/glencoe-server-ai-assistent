const ComboBox = require('../../ComboBox');
const ViewComboBox = require('./ViewComboBox');

class ConstraintDisplayComboBox extends ComboBox {
  constructor (viewComboBox) {
    super(t('ConstraintDisplayComboBox.selectHint'));

    this.element.classList.add('constraintDisplayComboBox');

    this.setSupportedConstraintDisplayTypes(viewComboBox.getSelectedItem());
    viewComboBox.on(ViewComboBox.CHANGED, this.setSupportedConstraintDisplayTypes.bind(this));
  }

  setSupportedConstraintDisplayTypes (view) {
    this.setItems(view.getSupportedConstraintDisplayTypes());
  }

  getSelectOptionText (item) {
    return t(`ConstraintDisplay.${item}`);
  }
}

module.exports = ConstraintDisplayComboBox;
