const Component = require('../Component');

class MenuItem extends Component {
  constructor (menu, labelText = null, icon = null, ...classList) {
    super('li');

    this.element.title = labelText;
    this.element.classList.add(...classList);

    this.element.addEventListener('mouseover', () => { menu.hideSubMenus(); });

    if (labelText === MenuItem.SEPARATOR) {
      this.element.classList.add('separator', 'disabled');
    } else {
      if (icon) {
        if (icon.endsWith('.svg') || icon.endsWith('.png')) {
          const iconImg = document.createElement('img');
          iconImg.classList.add('icon');
          iconImg.src = icon;
          this.element.appendChild(iconImg);
        } else {
          const iconSpan = document.createElement('span');
          iconSpan.classList.add('icon');
          iconSpan.textContent = icon;
          this.element.appendChild(iconSpan);
        }
      }

      if (labelText) {
        const label = document.createElement('span');
        label.classList.add('label');
        label.textContent = labelText;
        this.element.appendChild(label);
      }
    }
  }

  static create (menu, labelText = null, icon = null, onSelectOrSubMenu = null, ...classList) {
    const menuItem = new MenuItem(menu, labelText, icon, ...classList);

    if (typeof onSelectOrSubMenu === 'function') {
      menuItem.getElement().addEventListener('mousedown', event => {
        event.preventDefault();
        event.stopPropagation();

        onSelectOrSubMenu(event);

        menu.hide();
      });

      menu.addItem(menuItem);
    } else if (onSelectOrSubMenu) {
      const subMenuIndicator = document.createElement('span');
      subMenuIndicator.classList.add('icon', 'subMenuIndicator');
      subMenuIndicator.textContent = 'chevron_right';
      menuItem.getElement().appendChild(subMenuIndicator);

      menuItem.getElement().addEventListener('mouseover', () => {
        const menuItemBox = menuItem.getElement().getBoundingClientRect();
        const menuPaddingTop = Number.parseFloat(window.getComputedStyle(menu.getElement()).getPropertyValue('padding-top'));
        onSelectOrSubMenu.show(menuItemBox.right, menuItemBox.top - menuPaddingTop);
      });

      menu.addItem(menuItem, onSelectOrSubMenu);
    } else {
      menu.addItem(menuItem);
    }

    return menuItem;
  }
}

MenuItem.SEPARATOR = '';

module.exports = MenuItem;
