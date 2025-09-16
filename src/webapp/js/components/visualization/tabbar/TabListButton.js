const IconButton = require('../../IconButton');
const TabListMenu = require('./TabListMenu');

class TabListButton extends IconButton {
  constructor (tabBar) {
    super('more_vert', t('AllTabs'), false, false, false, 'tabListButton');

    this.setDisabled(tabBar.getCount() === 0);

    const tabListMenu = new TabListMenu(tabBar);

    this.on(IconButton.CLICK, () => {
      const buttonBox = this.getElement().getBoundingClientRect();
      tabListMenu.show(buttonBox.left, buttonBox.bottom);
    });
  }
}

module.exports = TabListButton;
