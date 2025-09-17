const hammer = require('hammerjs');

const glencoe = require('../../../../lib/glencoe-lib');
const HTML = glencoe.HTML;

const Component = require('../Component');
const Constants = require('../Constants');
const Detector = require('../../common/Detector');
const Icon = require('../Icon');
const IconButton = require('../IconButton');

const CSS_CLASS_SELECTION = 'selected';
const CSS_CLASS_INDICATOR = 'indicator';
const CSS_CLASS_LABEL = 'label';

const DBL_CLICK_DELAY = 150;

class SideBarList extends Component {
  constructor (config = null) {
    super('ol');

    this.element.classList.add('sideBarList');

    this.config = {};
    this.config.selectable = config ? !!config.selectable : false;
    this.config.unselectable = config ? !!config.unselectable : false;
    this.config.openable = config ? !!config.openable : false;
    this.config.editable = config ? !!config.editable : false;
    this.config.deletable = config ? !!config.deletable : false;
    this.config.indicators = config ? !!config.indicators : false;
    this.config.sorted = config ? (typeof config.sorted === 'undefined' ? true : !!config.sorted) : true;

    this.items = [];
    this.selectedItem = null;
    this.selectedListItem = null;

    this.element.addEventListener('click', event => {
      let clickedListItem = null;

      if (event.target.tagName === 'LI') {
        clickedListItem = event.target;
      }
      if (event.target.classList.contains(CSS_CLASS_LABEL)) {
        clickedListItem = event.target.parentElement;
      }

      if (clickedListItem) {
        this.onClick(this.items[this.getListItems().indexOf(clickedListItem)]);

        if (this.config.selectable) {
          if (this.config.editable) {
            this.dblclick = false;
            setTimeout(() => {
              if (!this.dblclick) {
                this.selectListItem(this.config.unselectable && clickedListItem === this.selectedListItem ? null : clickedListItem);
              }
            }, DBL_CLICK_DELAY);
          } else {
            this.selectListItem(this.config.unselectable && clickedListItem === this.selectedListItem ? null : clickedListItem);
          }
        }
      }
    });

    if (this.config.indicators) {
      this.indicators = new Map();
    }
  }

  select (item) {
    if (item) {
      const index = this.getIndexOf(item);
      if (index > -1) {
        this.selectListItem(this.getListItemAt(index));
      }
    } else {
      this.resetSelection();
    }
  }

  resetSelection () {
    this.selectListItem(null);
  }

  selectListItem (listItem) {
    if (this.selectedListItem) {
      this.selectedListItem.classList.remove(CSS_CLASS_SELECTION);
      this.selectedListItem = null;
    }

    if (listItem) {
      listItem.classList.add(CSS_CLASS_SELECTION);
      this.selectedListItem = listItem;
    }

    this.onSelect(this.getSelectedItem());
  }

  getSelectedItem () {
    const selectedIndex = this.getSelectedIndex();
    return selectedIndex >= 0 ? this.items[selectedIndex] : null;
  }

  getSelectedIndex () {
    return this.getListItems().indexOf(this.selectedListItem);
  }

  getListItemAt (index) {
    const listItems = this.getListItems();
    if (index < 0 || index >= listItems.length) {
      return null;
    }
    return listItems[index];
  }

  getListItems () {
    return Array.from(this.element.children);
  }

  getItems () {
    return this.items;
  }

  setItems (items) {
    this.items = items || [];
    this.createListItems();
  }

  addItem (item) {
    this.items.push(item);
    this.createListItems();
  }

  updateItems () {
    this.createListItems();
  }

  deleteItem (item) {
    const index = this.getIndexOf(item);
    if (index !== -1) {
      this.items.splice(index, 1);
      this.createListItems();
    }
  }

  hasItem (item) {
    return this.getIndexOf(item) !== -1;
  }

  getIndexOf (item) {
    return this.items.indexOf(item);
  }

  createListItems () {
    HTML.removeChildNodes(this.element);

    if (this.config.sorted) {
      this.items.sort((a, b) => this.getListItemLabel(a).localeCompare(this.getListItemLabel(b)));
    }

    for (const item of this.items) {
      const listItem = this.createListItem(item);
      this.element.appendChild(listItem);
    }

    if (this.selectedItem && this.hasItem(this.selectedItem)) {
      this.select(this.selectedItem);
    } else {
      this.resetSelection();
    }
  }

  createListItem (item) {
    const listItem = document.createElement('li');

    if (this.config.indicators) {
      const indicator = new Icon('', CSS_CLASS_INDICATOR);

      this.indicators.set(item, indicator);
      this.setIndicator(item, this.getIndicatorClass(item));

      listItem.appendChild(indicator.getElement());
    }

    const labelText = this.getListItemLabel(item);
    let label = null;

    if (this.config.editable) {
      label = document.createElement('input');
      label.type = 'text';
      label.value = labelText;
      label.readOnly = true;

      label.addEventListener('dblclick', () => {
        this.dblclick = true;
        this.enableInput(label);
      });

      const onChangeLabel = () => {
        if (this.onListItemLabelChanged(item, label.value)) {
          this.disableInput(label);
        } else {
          label.focus();
          label.select();
        }
      };

      label.addEventListener('focusout', onChangeLabel);

      label.addEventListener('keyup', event => {
        if (event.keyCode === Constants.KEY_CODE_ENTER) {
          onChangeLabel();
        } else if (event.keyCode === Constants.KEY_CODE_ESCAPE) {
          label.value = labelText;
          this.disableInput(label);
          this.updateItems();
        }
      });
    } else {
      label = document.createElement('div');
      label.innerHTML = labelText;
    }

    label.classList.add(CSS_CLASS_LABEL);
    label.title = this.getListItemHint(item);
    listItem.appendChild(label);

    if (Detector.isMobileDevice()) {
      const gestures = new hammer.Manager(listItem);

      if (this.config.openable) {
        gestures.add(new hammer.Press({
          pointers: 1,
          time: 400
        }));
        gestures.on('press', () => {
          this.onOpen(item);
        });
      }

      if (this.config.deletable) {
        gestures.add(new hammer.Swipe({
          direction: hammer.DIRECTION_RIGHT
        }));
        gestures.on('swiperight', () => {
          this.onDelete(item);
        });
      }
    } else {
      if (this.config.openable) {
        listItem.addEventListener('dblclick', () => {
          this.onOpen(item);
        });
      }

      if (this.config.deletable) {
        listItem.appendChild(new IconButton('delete', t('Remove'), false, false, true).on(IconButton.CLICK, () => {
          this.onDelete(item);
        }).getElement());
      }
    }

    listItem.addEventListener('mouseover', () => {
      this.onHover(item);
    });
    listItem.addEventListener('mouseout', () => {
      this.onHover(null);
    });

    return listItem;
  }

  enableInput (input) {
    input.readOnly = false;
    input.select();
  }

  disableInput (input) {
    input.readOnly = true;
    window.getSelection().removeAllRanges();
  }

  inputIsEnabled (input) {
    return input.readOnly === false;
  }

  onListItemLabelChanged (item, newListItemLabel) { // eslint-disable-line no-unused-vars
    return true;
  }

  getIndicatorClass (item) { // eslint-disable-line no-unused-vars
    return SideBarList.INDICATOR_DEFAULT;
  }

  setIndicator (item, value) {
    if (this.config.indicators) {
      const indicator = this.indicators.get(item);
      if (indicator) {
        indicator.getElement().classList.remove(SideBarList.INDICATOR_DEFAULT, SideBarList.INDICATOR_OK, SideBarList.INDICATOR_WARNING, SideBarList.INDICATOR_ERROR);
        indicator.getElement().classList.add(value);

        indicator.setId(this.getIndicatorIconId(item));
      }
    }
  }

  getIndicatorIconId (item) {
    switch (this.getIndicatorClass(item)) {
      case SideBarList.INDICATOR_OK:
        return 'check_circle';
      case SideBarList.INDICATOR_PROGRESS:
        return 'lens';
      case SideBarList.INDICATOR_WARNING:
        return 'error';
      case SideBarList.INDICATOR_ERROR:
        return 'cancel';
      default:
        return 'radio_button_unchecked';
    }
  }

  getListItemHint (item) {
    return this.getListItemLabel(item);
  }

  getListItemLabel (item) {
    return item.toString();
  }

  onHover (item) { // eslint-disable-line no-unused-vars
    // intentionally left blank
  }

  onClick (item) { // eslint-disable-line no-unused-vars
    // intentionally left blank
  }

  onOpen (item) { // eslint-disable-line no-unused-vars
    // intentionally left blank
  }

  onSelect (item) {
    this.selectedItem = item;
  }

  onDelete (item) { // eslint-disable-line no-unused-vars
    if (this.indicators) {
      this.indicators.delete(item);
    }
  }

  highlight (filter = null) {
    const CSS_CLASS = 'highlight';

    this.getListItems().forEach(listItem => listItem.classList.remove(CSS_CLASS));

    if (filter) {
      this.items.filter(filter).forEach(item => {
        this.getListItemAt(this.getIndexOf(item)).classList.add(CSS_CLASS);
      });
    }
  }
}

SideBarList.MULTILINE = 'multiline';

SideBarList.INDICATOR_DEFAULT = 'default';
SideBarList.INDICATOR_OK = 'ok';
SideBarList.INDICATOR_PROGRESS = 'progress';
SideBarList.INDICATOR_WARNING = 'warning';
SideBarList.INDICATOR_ERROR = 'error';

module.exports = SideBarList;
