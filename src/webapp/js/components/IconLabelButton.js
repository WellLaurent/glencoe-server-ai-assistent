const IconButton = require('./IconButton');

class IconLabelButton extends IconButton {
  constructor (iconId = '', text = '', hint = '', showBorder = true, useDiv = false, ...classList) {
    super(iconId, hint, showBorder, useDiv, false, 'iconLabelButton', ...classList);

    this.setText(text);
  }

  buildChildren () {
    super.buildChildren();

    this.label = document.createElement('span');
    this.label.classList.add('label');
    this.getElement().appendChild(this.label);
  }

  getText () {
    return this.label.textContent;
  }

  setText (text) {
    this.label.textContent = text;
  }
}

module.exports = IconLabelButton;
