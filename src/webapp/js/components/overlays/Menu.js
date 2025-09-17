const HTML = require('../../../../lib/glencoe-lib').HTML;

const MenuItem = require('./MenuItem');
const Overlay = require('./Overlay');

const CSS_CLASS_SUBMENU = 'subMenu';

class Menu extends Overlay {
  constructor (id, viewportElement = null) {
    super('div', id, viewportElement);

    this.element.classList.add('menu');

    this.subMenus = new Set();

    window.addEventListener('mousedown', this.hide.bind(this));
  }

  buildChildren () {
    super.buildChildren();

    this.list = document.createElement('ol');
    this.element.appendChild(this.list);
  }

  onShow (x, y) {
    if (!this.list.hasChildNodes()) {
      return false;
    } else {
      return super.onShow(x, y);
    }
  }

  addSeparator () {
    MenuItem.create(this, MenuItem.SEPARATOR);
  }

  addItem (menuItem, subMenu = null) {
    if (subMenu) {
      subMenu.getElement().classList.add(CSS_CLASS_SUBMENU);
      this.subMenus.add(subMenu);
    }

    this.list.appendChild(menuItem.getElement());
  }

  removeItems () {
    HTML.removeChildNodes(this.list);
  }

  isSubMenu () {
    return this.element.classList.contains(CSS_CLASS_SUBMENU);
  }

  hideSubMenus () {
    for (const subMenu of this.subMenus) {
      subMenu.hide();
    }
  }
}

module.exports = Menu;
