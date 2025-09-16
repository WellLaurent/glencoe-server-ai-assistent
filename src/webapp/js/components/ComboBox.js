const Component = require('./Component');

class ComboBox extends Component {
  constructor (selectHint, buttonHint = '', config = null) {
    super();

    this.element.classList.add('comboBox');

    this.config = {};
    this.config.sorted = config ? !!config.sorted : false;

    this.buildChildren(selectHint, buttonHint);
    this.setItems([]);
  }

  buildChildren (selectHint, buttonHint = '') {
    super.buildChildren();

    this.appendSelect(selectHint);
    if (buttonHint) {
      this.appendButton(buttonHint);
    }
  }

  appendSelect (hint) {
    this.select = document.createElement('select');
    this.select.title = hint;
    this.select.addEventListener('change', this.onSelectChanged.bind(this));
    this.element.appendChild(this.select);
  }

  onSelectChanged () {
    if (this.button) {
      this.setDisabled(this.select.selectedIndex === -1);
    }

    this.emit(ComboBox.CHANGED, this.getSelectedItem());
    this.emit(ComboBox.CLICKED, this.getSelectedItem());
  }

  appendButton (hint) {
    this.button = document.createElement('button');
    this.button.title = hint;
    this.button.addEventListener('click', this.onButtonClicked.bind(this));
    this.element.appendChild(this.button);
  }

  onButtonClicked () {
    this.emit(ComboBox.CLICKED, this.getSelectedItem());
  }

  isDisabled () {
    return this.select.disabled;
  }

  disable (buttonText = null) {
    this.setDisabled(true, buttonText);
  }

  enable () {
    this.setDisabled(false);
  }

  setDisabled (value, buttonText = null) {
    if (this.button) {
      this.button.disabled = value;
      this.button.textContent = value ? (buttonText || t('NotAvailable')) : this.select.selectedIndex === -1 ? t('Choose') : this.getSelectOptionText(this.getSelectedItem());
    }
    this.select.disabled = value;
  }

  getItems () {
    return this.items;
  }

  setItems (items, indexToSelect = 0) {
    this.items = items;

    if (this.config.sorted) {
      this.items.sort((a, b) => this.getSelectOptionText(a).localeCompare(this.getSelectOptionText(b)));
    }

    this.removeSelectOptions();
    this.appendSelectOptions();
    this.setDisabled(!Object.keys(this.items).length);
    this.setSelectedIndex(Object.keys(this.items).length ? indexToSelect : -1);
  }

  removeSelectOptions () {
    while (this.select.options.length) {
      this.select.remove(0);
    }
  }

  appendSelectOptions () {
    for (let i = 0, n = this.items.length; i < n; i++) {
      this.appendSelectOption(this.items[i]);
    }
  }

  appendSelectOption (item) {
    const selectOption = document.createElement('option');
    selectOption.textContent = this.getSelectOptionText(item);
    this.select.add(selectOption);
  }

  getSelectOptionText (item) {
    return item.toString();
  }

  getCount () {
    return this.items.length;
  }

  selectNext () {
    this.setSelectedIndex((this.getSelectedIndex() + 1) % this.getCount());
  }

  getSelectedIndex () {
    return this.select.selectedIndex;
  }

  setSelectedIndex (index) {
    if (index < -1 || index >= this.items.length) {
      return;
    }
    this.select.selectedIndex = index;
    this.onSelectChanged();
  }

  getSelectedItem () {
    const selectedIndex = this.getSelectedIndex();
    return selectedIndex === -1 ? null : this.items[selectedIndex];
  }

  getIndexOf (item) {
    return this.items.indexOf(item);
  }
}

ComboBox.CHANGED = 'GLENCOE_COMBOBOX_CHANGED';
ComboBox.CLICKED = 'GLENCOE_COMBOBOX_CLICKED';

module.exports = ComboBox;
