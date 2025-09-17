const glencoe = require('../../../../lib/glencoe-lib');
const Event = glencoe.Event;
const HTML = glencoe.HTML;

const Component = require('../Component');
const Constants = require('../Constants');

const DISABLED_CLASS = 'disabled';

const overlayContainer = document.getElementById('overlays');
const overlays = new Set();

class Overlay extends Component {
  constructor (tagName, id, viewportElement = null) {
    super(tagName);

    this.element.id = id;

    this.viewportElement = viewportElement;

    this.buildChildren();

    this.hide();

    const existingOverlay = document.getElementById(id);
    if (existingOverlay) {
      overlayContainer.replaceChild(this.getElement(), existingOverlay);
    } else {
      overlayContainer.appendChild(this.getElement());
    }

    overlays.add(this);
  }

  buildChildren () {
    super.buildChildren();

    this.title = HTML.createH1();
    this.element.appendChild(this.title);
  }

  getTitle () {
    return this.title.textContent;
  }

  setTitle (title) {
    this.title.textContent = title;
  }

  hide () {
    if (!this.onHide()) {
      return;
    }

    HTML.setPosition(this.element, 0, 0);
    HTML.hide(this.element);

    this.visible = false;
  }

  onHide () {
    return true;
  }

  show (x = null, y = null) {
    if (!this.onShow(x, y)) {
      return;
    }

    Event.emit('overlay.show', this);

    HTML.show(this.element);

    this.setPosition(x, y);

    this.focus();

    this.visible = true;
  }

  setPosition (x = null, y = null) {
    const formBox = this.element.getBoundingClientRect();

    // center form within viewportElement or window
    // respect bounding box of viewportElement or window
    if (this.viewportElement) {
      const contextBox = this.viewportElement.getBoundingClientRect();

      if (x === null) {
        x = contextBox.left + ((contextBox.width - formBox.width) / 2);
      } else if (x + formBox.width > contextBox.right) {
        x = contextBox.right - formBox.width - Constants.VISUALIZATION_PADDING;
      }

      if (y === null) {
        y = contextBox.top + ((contextBox.height - formBox.height) / 2);
      } else if (y + formBox.height > contextBox.bottom) {
        y = contextBox.bottom - formBox.height - Constants.VISUALIZATION_PADDING;
      }
    } else {
      if (x === null) {
        x = (window.innerWidth - formBox.width) / 2;
      } else if (x + formBox.width > window.innerWidth) {
        x = window.innerWidth - formBox.width - Constants.VISUALIZATION_PADDING;
      }

      if (y === null) {
        y = (window.innerHeight - formBox.height) / 2;
      } else if (y + formBox.height > window.innerHeight) {
        y = window.innerHeight - formBox.height - Constants.VISUALIZATION_PADDING;
      }
    }

    HTML.setPosition(this.element, x, y);
  }

  focus () {
    const ctaButton = this.element.querySelector(`.${Overlay.CSS_CLASS_CTA}`);
    if (ctaButton) {
      ctaButton.focus();
    }
  }

  onShow (x, y) { // eslint-disable-line no-unused-vars
    return true;
  }

  static show (...args) {
    this.instance = this.instance || new this();
    this.instance.show(...args);
  }

  static hideAll (force = true) {
    if (force || !Overlay.isBodyDisabled()) {
      overlays.forEach(overlay => {
        if (overlay.visible) {
          overlay.hide();
        }
      });
    }
  }

  static isBodyDisabled () {
    return document.body.classList.contains(DISABLED_CLASS);
  }

  static disableBody () {
    document.body.classList.add(DISABLED_CLASS);
  }

  static enableBody () {
    document.body.classList.remove(DISABLED_CLASS);
  }
}

Overlay.CSS_CLASS_CTA = 'cta';

module.exports = Overlay;
