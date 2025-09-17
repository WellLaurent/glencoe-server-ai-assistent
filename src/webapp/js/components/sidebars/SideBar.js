const HTML = require('../../../../lib/glencoe-lib').HTML;

const AccountProxy = require('../../communication/AccountProxy');
const Component = require('../Component');
const IconButton = require('../IconButton');
const Settings = require('../../common/Settings');
const SideBarPosition = require('./SideBarPosition');
const SideBarTab = require('./SideBarTab');

const CSS_CLASS_MINIMIZED = 'minimized';
const CSS_CLASS_TAB = 'tab';
const CSS_CLASS_SELECTED = 'selected';

const DATA_ATTRIBUTE_TAB_ID = 'data-tab-id';

class SideBar extends Component {
  constructor (elementId, sideBarPosition, tabs) {
    super(null, elementId);

    if (!Object.values(SideBarPosition).includes(sideBarPosition)) {
      throw new TypeError("Argument 'sideBarPosition' must be of type 'SideBarPosition'");
    }
    this.position = sideBarPosition;
    this.element.classList.add('sideBar', sideBarPosition);

    if (!Array.isArray(tabs)) {
      throw new TypeError("Argument 'tabs' must be of type 'Array'");
    }
    if (!tabs.length || !(tabs[0] instanceof SideBarTab)) {
      throw new Error("Argument 'tabs' must contain at least one element of type 'SideBarTab'");
    }
    this.tabs = new Map();
    for (const tab of tabs) {
      this.tabs.set(tab.getId(), tab);
    }

    this.buildChildren();

    this.readSettings();
    AccountProxy.once(AccountProxy.SIGN_IN, this.readSettings.bind(this));
  }

  buildChildren () {
    this.appendTabs();
    this.appendContent();
  }

  appendTabs () {
    this.tabElements = document.createElement('div');
    this.tabElements.classList.add('tabs');
    for (const tab of this.tabs.values()) {
      this.tabElements.appendChild(this.createTab(tab));
    }
    this.element.appendChild(this.tabElements);
  }

  createTab (tab) {
    const button = new IconButton(tab.getIconId(), tab.getTitle()).on(IconButton.CLICK, () => {
      if (!this.minimized && this.selectedTab === tab) {
        this.minimize();
      } else {
        this.changeTab(tab);
        this.maximize();
      }
    }).getElement();

    button.classList.add(CSS_CLASS_TAB);
    button.setAttribute(DATA_ATTRIBUTE_TAB_ID, tab.getId());

    return button;
  }

  appendContent () {
    this.contentElement = document.createElement('div');
    this.contentElement.classList.add('content');
    this.element.appendChild(this.contentElement);
  }

  readSettings () {
    this.changeTab(this.tabs.get(Settings.get(this.position === SideBarPosition.LEFT ? Settings.LEFT_SIDEBAR_TAB : Settings.RIGHT_SIDEBAR_TAB)), false);

    if (Settings.get(this.position === SideBarPosition.LEFT ? Settings.SHOW_LEFT_SIDEBAR : Settings.SHOW_RIGHT_SIDEBAR)) {
      this.maximize(false);
    } else {
      this.minimize(false);
    }
  }

  changeTab (tab, storeSetting = true) {
    this.tabElements.querySelectorAll(`.${CSS_CLASS_TAB}`).forEach(tabElement => {
      tabElement.classList.remove(CSS_CLASS_SELECTED);
    });
    HTML.removeChildNodes(this.contentElement);

    if (tab) {
      this.tabElements.querySelector(`[${DATA_ATTRIBUTE_TAB_ID}="${tab.getId()}"]`).classList.add(CSS_CLASS_SELECTED);
      this.contentElement.appendChild(tab.getElement());
    }

    this.selectedTab = tab;

    if (storeSetting) {
      Settings.set(this.position === SideBarPosition.LEFT ? Settings.LEFT_SIDEBAR_TAB : Settings.RIGHT_SIDEBAR_TAB, tab ? tab.getId() : null);
    }
  }

  maximize (storeSetting = true) {
    this.element.classList.remove(CSS_CLASS_MINIMIZED);

    this.minimized = false;

    if (storeSetting) {
      Settings.set(this.position === SideBarPosition.LEFT ? Settings.SHOW_LEFT_SIDEBAR : Settings.SHOW_RIGHT_SIDEBAR, true);
    }
  }

  minimize (storeSetting = true) {
    this.element.classList.add(CSS_CLASS_MINIMIZED);

    this.minimized = true;

    if (storeSetting) {
      Settings.set(this.position === SideBarPosition.LEFT ? Settings.SHOW_LEFT_SIDEBAR : Settings.SHOW_RIGHT_SIDEBAR, false);
    }
  }
}

module.exports = SideBar;
