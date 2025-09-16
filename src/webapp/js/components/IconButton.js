const Component = require('./Component');
const Icon = require('./Icon');

const CSS_CLASS_HIDDEN = 'hidden';

class IconButton extends Component {
  constructor (iconId = '', hint = '', showBorder = false, useDiv = false, showOnHover = false, ...classList) {
    super(useDiv ? 'div' : 'button');

    this.element.classList.add('iconButton', ...classList);
    if (showBorder) {
      this.element.classList.add('border');
    }
    if (showOnHover) {
      this.element.classList.add('showOnHover');
    }
    this.element.classList.add(...classList);

    this.element.addEventListener('click', () => {
      this.emit(IconButton.CLICK);
    });

    this.buildChildren();
    this.setIconId(iconId);
    this.setHint(hint);
  }

  buildChildren () {
    super.buildChildren();

    this.icon = new Icon();
    this.element.appendChild(this.icon.getElement());
  }

  getIconId () {
    return this.icon.getId();
  }

  setIconId (iconId) {
    this.icon.setId(iconId);
  }

  getHint () {
    return this.element.title;
  }

  setHint (hint) {
    this.element.title = hint;
  }

  isDisabled () {
    return this.element.disabled;
  }

  disable () {
    this.setDisabled(true);
  }

  enable () {
    this.setDisabled(false);
  }

  setDisabled (value) {
    this.element.disabled = value;
  }

  isVisible () {
    return this.element.classList.contains(CSS_CLASS_HIDDEN);
  }

  setVisible (value) {
    if (value) {
      this.show();
    } else {
      this.hide();
    }
  }

  show () {
    this.element.classList.remove(CSS_CLASS_HIDDEN);
  }

  hide () {
    this.element.classList.add(CSS_CLASS_HIDDEN);
  }
}

IconButton.CLICK = 'GLENCOE_ICONBUTTON_CLICK';

module.exports = IconButton;
