const Menu = require('../../overlays/Menu');
const MenuItem = require('../../overlays/MenuItem');

class TabListMenu extends Menu {
  constructor (tabBar) {
    super('tabListMenu');

    this.tabBar = tabBar;
  }

  onShow (x, y) {
    this.removeItems();

    for (let i = 0, n = this.tabBar.getCount(); i < n; i++) {
      MenuItem.create(this, this.tabBar.getItemAt(i).getName(), null, () => {
        this.tabBar.setSelectedIndex(i);
      });
    }

    return super.onShow(x, y);
  }
}

module.exports = TabListMenu;
