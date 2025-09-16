const Overlay = require('./Overlay');
const Constants = require('../Constants');

class PropertiesForm extends Overlay {
  constructor (id, viewportElement = null) {
    super('form', id, viewportElement);

    this.element.classList.add('propertiesForm');

    this.element.addEventListener('submit', this.onSubmit.bind(this));
    this.element.addEventListener('keyup', this.onKeyUp.bind(this));
  }

  onSubmit (event) {
    event.preventDefault();

    if (document.activeElement) {
      document.activeElement.blur();
    }
  }

  onKeyUp (event) {
    if (event.keyCode === Constants.KEY_CODE_ESCAPE) {
      this.hide();
    }
  }
}

module.exports = PropertiesForm;
