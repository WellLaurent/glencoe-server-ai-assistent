const Component = require('../Component');

class MenuItem extends Component {
  constructor (menu, labelText = null, icon = null, onSelectOrSubMenu = null, ...classList) {
    super('li');

    let onSelect = null;
    let subMenu = null;
    if (typeof onSelectOrSubMenu === 'function') {
      onSelect = onSelectOrSubMenu;
    } else if (onSelectOrSubMenu) {
      subMenu = onSelectOrSubMenu;
    }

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

      if (onSelect) {
        this.element.addEventListener('mousedown', event => {
          event.preventDefault();
          event.stopPropagation();

          onSelect(event);

          menu.hide();
        });
      } else if (subMenu) {
        const subMenuIndicator = document.createElement('span');
        subMenuIndicator.classList.add('icon', 'subMenuIndicator');
        subMenuIndicator.textContent = 'chevron_right';
        this.element.appendChild(subMenuIndicator);

        this.element.addEventListener('mouseover', () => {
          const menuItemBox = this.element.getBoundingClientRect();
          const menuPaddingTop = parseFloat(window.getComputedStyle(menu.getElement()).getPropertyValue('padding-top'));
          subMenu.show(menuItemBox.right, menuItemBox.top - menuPaddingTop);
        });
      }
    }

    menu.addItem(this, subMenu);
  }
}

MenuItem.SEPARATOR = '';

module.exports = MenuItem;
