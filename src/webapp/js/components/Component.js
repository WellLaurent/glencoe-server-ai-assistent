const EventEmitter = require('events');

const HTML = require('../../../lib/glencoe-lib').HTML;

class Component extends EventEmitter {
  constructor (tagName = 'div', selector = null) {
    super();

    if (tagName) {
      this.element = document.createElement(tagName);
    } else if (selector) {
      this.element = document.querySelector(selector);
      if (!this.element) {
        throw new Error(`Element '${selector}' not found`);
      }
      HTML.removeChildNodes(this.element);
    }
  }

  getElement () {
    return this.element;
  }

  update () {
    HTML.removeChildNodes(this.element);
    this.buildChildren();
  }

  buildChildren () {
    // intentionally left blank
  }
}

module.exports = Component;
