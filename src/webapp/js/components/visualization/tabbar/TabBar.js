const hammer = require('hammerjs');

const glencoe = require('../../../../../lib/glencoe-lib');
const Event = glencoe.Event;
const FeatureModel = glencoe.FeatureModel;
const HTML = glencoe.HTML;

const Component = require('../../Component');
const Detector = require('../../../common/Detector');
const IconButton = require('../../IconButton');
const LockIcon = require('./LockIcon');
const TabBarBrowseButton = require('./TabBarBrowseButton');
const TabBarToggleFullscreenButton = require('./TabBarToggleFullscreenButton');
const TabListButton = require('./TabListButton');

const CSS_CLASS_BUTTONS = 'buttons';
const CSS_CLASS_LABEL = 'label';
const CSS_CLASS_SELECTED = 'selected';

class TabBar extends Component {
  constructor () {
    super();

    this.element.classList.add('tabBar');

    this.models = [];
    this.tabs = new Map();
    this.selectedIndex = -1;

    this.buildChildren();

    Event.on(FeatureModel.MODIFIED, featureModel => {
      this.updateTab(featureModel);
    });

    this.on(TabBar.TAB_CREATED, this.onCountChanged.bind(this));
    this.on(TabBar.TAB_CLOSED, this.onCountChanged.bind(this));
  }

  buildChildren () {
    super.buildChildren();

    this.appendLeftButtonsContainer();
    this.appendCustomButtonsContainer();
    this.appendTabsContainer();
    this.appendTabListButton();
    this.appendRightButtonsContainer();
  }

  appendLeftButtonsContainer () {
    const container = document.createElement('div');
    container.classList.add(CSS_CLASS_BUTTONS);
    this.element.appendChild(container);

    container.appendChild(new TabBarBrowseButton().getElement());

    container.appendChild(new IconButton('file_download', t('ExportTab.exportModelButton_format', { format: 'GFM' }), false, false, false, 'exportButton').on(IconButton.CLICK, () => {
      Event.emit('export');
    }).getElement());

    container.appendChild(new IconButton('add', t('CreateNewModel')).on(IconButton.CLICK, () => {
      this.emit(TabBar.CREATE_NEW_FEATURE_MODEL);
    }).getElement());
  }

  appendCustomButtonsContainer () {
    this.customButtonsContainer = document.createElement('div');
    this.customButtonsContainer.classList.add(CSS_CLASS_BUTTONS);
    this.element.appendChild(this.customButtonsContainer);
  }

  setCustomButtons (buttons) {
    HTML.removeChildNodes(this.customButtonsContainer);
    if (Array.isArray(buttons) && buttons.length > 0) {
      for (let i = 0, n = buttons.length; i < n; i++) {
        this.customButtonsContainer.appendChild(buttons[i].getElement());
      }
    }
  }

  appendTabListButton () {
    this.tabListButton = new TabListButton(this);
    this.element.appendChild(this.tabListButton.getElement());
  }

  appendRightButtonsContainer () {
    const buttons = document.createElement('div');
    buttons.classList.add(CSS_CLASS_BUTTONS);
    this.element.appendChild(buttons);

    buttons.appendChild(new IconButton('aspect_ratio', t('FitToWindow')).on(IconButton.CLICK, () => {
      this.emit(TabBar.FIT_TO_WINDOW);
    }).getElement());

    if (Detector.supportsFullscreen()) {
      buttons.appendChild(new TabBarToggleFullscreenButton().on(TabBarToggleFullscreenButton.CLICK, () => {
        this.emit(TabBar.TOGGLE_FULLSCREEN);
      }).getElement());
    }
  }

  appendTabsContainer () {
    this.tabsElement = document.createElement('div');
    this.tabsElement.classList.add('tabs');
    this.element.appendChild(this.tabsElement);
  }

  onCountChanged () {
    this.tabListButton.setDisabled(this.getCount() === 0);
  }

  getCount () {
    return this.models.length;
  }

  selectPrevious () {
    let index = this.getSelectedIndex() - 1;
    if (index < 0) {
      index += this.getCount();
    }
    this.setSelectedIndex(index);
  }

  selectNext () {
    this.setSelectedIndex((this.getSelectedIndex() + 1) % this.getCount());
  }

  getSelectedIndex () {
    return this.selectedIndex;
  }

  setSelectedIndex (index) {
    this.selectTab(this.getTabAt(index));
  }

  getSelectedItem () {
    return this.getItemAt(this.selectedIndex);
  }

  getItemAt (index) {
    if (index < 0 || index >= this.getCount()) {
      return null;
    }

    return this.models[index];
  }

  getIndexOf (featureModel) {
    if (!(featureModel instanceof glencoe.FeatureModel)) {
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }

    return this.models.findIndex(model => model.getId() === featureModel.getId());
  }

  addItem (featureModel) {
    if (!(featureModel instanceof glencoe.FeatureModel)) {
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }

    this.createTab(featureModel);

    return this.models.length - 1;
  }

  createTab (featureModel) {
    const tab = document.createElement('div');
    tab.classList.add('tab');
    tab.title = featureModel.getName();
    tab.addEventListener('click', event => {
      if (event.currentTarget === tab && event.target.parentElement && event.target.parentElement !== closeButton.getElement()) {
        this.selectTab(tab);
      }
    });
    tab.addEventListener('contextmenu', event => {
      if (event.currentTarget === tab && event.target.parentElement && event.target.parentElement !== closeButton.getElement()) {
        event.preventDefault();
        featureModel.clone();
      }
    });

    if (Detector.isMobileDevice()) {
      this.enableGestures(tab, featureModel);
    }

    tab.appendChild(new LockIcon(featureModel).getElement());

    const label = document.createElement('span');
    label.classList.add(CSS_CLASS_LABEL);
    label.textContent = featureModel.getName();
    tab.appendChild(label);

    const closeButton = new IconButton('close', t('Close'), false, false, true, 'closeButton').on(IconButton.CLICK, () => {
      this.closeTab(tab);
    });
    tab.appendChild(closeButton.getElement());

    this.models.push(featureModel);
    this.tabs.set(featureModel.getId(), tab);
    this.tabsElement.appendChild(tab);

    this.emit(TabBar.TAB_CREATED, featureModel);

    return tab;
  }

  enableGestures (tab, featureModel) {
    const gestures = new hammer.Manager(tab);

    gestures.add(new hammer.Swipe());
    gestures.on('swiperight', () => {
      this.closeTab(tab);
    });

    gestures.add(new hammer.Press({ time: 400 }));
    gestures.on('press', () => {
      featureModel.clone();
    });
  }

  removeItem (featureModel) {
    if (!(featureModel instanceof glencoe.FeatureModel)) {
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }

    const index = this.getIndexOf(featureModel);
    if (index > -1) {
      this.closeTab(this.getTabAt(index), false);
    }
  }

  closeTab (tab, showToast = true) {
    const indexToDelete = this.getTabIndexOf(tab);
    if (indexToDelete === -1) {
      return;
    }

    const featureModel = this.models[indexToDelete];

    const selectedTab = this.getTabAt(this.selectedIndex);

    this.models.splice(indexToDelete, 1);
    this.tabs.delete(featureModel.getId());
    this.tabsElement.removeChild(tab);

    this.emit(TabBar.TAB_CLOSED, featureModel, showToast);

    let tabToSelectIndex;
    const numberOfTabs = this.getCount();
    if (numberOfTabs === 0) {
      tabToSelectIndex = -1;
    } else if (indexToDelete === this.selectedIndex) {
      tabToSelectIndex = indexToDelete;
      if (tabToSelectIndex === numberOfTabs) {
        tabToSelectIndex = numberOfTabs - 1;
      }
    } else {
      tabToSelectIndex = this.getTabIndexOf(selectedTab);
    }

    this.setSelectedIndex(tabToSelectIndex);
  }

  selectTab (tab) {
    const index = tab ? this.getTabIndexOf(tab) : -1;

    this.resetSelection();
    if (tab) {
      tab.classList.add(CSS_CLASS_SELECTED);
    }

    this.selectedIndex = index;

    this.scrollToTab(tab);

    this.emit(TabBar.TAB_CHANGED, this.getSelectedItem());
  }

  resetSelection () {
    for (const element of this.getTabs()) {
      element.classList.remove(CSS_CLASS_SELECTED);
    }
  }

  scrollToTab (tab) {
    if (tab) {
      const tabLeft = tab.offsetLeft - this.tabsElement.offsetLeft;
      const tabRight = tabLeft + tab.offsetWidth;

      if (tabLeft < this.tabsElement.scrollLeft) {
        this.tabsElement.scrollLeft = tabLeft;
      } else if (tabRight > this.tabsElement.offsetWidth + this.tabsElement.scrollLeft) {
        this.tabsElement.scrollLeft = tabRight - this.tabsElement.offsetWidth;
      }
    } else {
      this.tabsElement.scrollLeft = 0;
    }
  }

  updateTab (featureModel) {
    const tab = this.tabs.get(featureModel.getId());

    if (tab) {
      tab.title = featureModel.getName();

      const label = tab.querySelector(`.${CSS_CLASS_LABEL}`);
      if (label) {
        label.textContent = featureModel.getName();
      }
    }
  }

  getTabIndexOf (tab) {
    return this.getTabs().indexOf(tab);
  }

  getTabAt (index) {
    if (index < 0 || index >= this.getCount()) {
      return null;
    }
    return this.getTabs()[index];
  }

  getTabs () {
    return Array.from(this.tabsElement.children);
  }
}

TabBar.CREATE_NEW_FEATURE_MODEL = 'GLENCOE_TABBAR_CREATE_NEW_FEATURE_MODEL';
TabBar.FIT_TO_WINDOW = 'GLENCOE_TABBAR_FIT_TO_WINDOW';
TabBar.TAB_CHANGED = 'GLENCOE_TABBAR_TAB_CHANGED';
TabBar.TAB_CLOSED = 'GLENCOE_TABBAR_TAB_CLOSED';
TabBar.TAB_CREATED = 'GLENCOE_TABBAR_TAB_CREATED';
TabBar.TOGGLE_FULLSCREEN = 'GLENCOE_TABBAR_TOGGLE_FULLSCREEN';

module.exports = TabBar;
