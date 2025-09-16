const Overlay = require('./Overlay');
const PropertiesForm = require('./PropertiesForm');

class ModalPropertiesForm extends PropertiesForm {
  constructor (id) {
    super(id);

    this.element.classList.add('modalPropertiesForm');
  }

  show () {
    super.show();

    Overlay.disableBody();
  }

  hide () {
    super.hide();

    Overlay.enableBody();
  }
}

module.exports = ModalPropertiesForm;
