const hammer = require('hammerjs');

const Event = require('../../../../../lib/glencoe-lib').Event;

const Detector = require('../../../common/Detector');
const IconButton = require('../../IconButton');
const SideBarList = require('../SideBarList');

class FeatureList extends SideBarList {
  constructor (featureModel) {
    super({
      openable: featureModel && !featureModel.isLocked(),
      deletable: featureModel && !featureModel.isLocked()
    });

    this.element.classList.add('featureList');

    this.featureModel = featureModel;

    this.setItems(featureModel && Array.from(featureModel.getFeatures().values()));
  }

  createListItem (feature) {
    const listItem = super.createListItem(feature);

    if (feature.isCommon()) {
      listItem.classList.add('common');
    }
    if (feature.isUnique()) {
      listItem.classList.add('unique');
    }
    if (feature.isDead()) {
      listItem.classList.add('dead');
    }

    if (Detector.isMobileDevice()) {
      this.enableCenterFeatureByGesture(listItem, feature);
    } else {
      this.enableCenterFeatureByMouse(listItem, feature);
    }

    return listItem;
  }

  enableCenterFeatureByGesture (listItem, feature) {
    const gestures = new hammer.Manager(listItem);
    gestures.add(new hammer.Tap());
    gestures.on('tap', () => {
      Event.emit('feature.center', feature);
    });
  }

  enableCenterFeatureByMouse (listItem, feature) {
    listItem.insertBefore(new IconButton('center_focus_strong', 'Move to feature', false, false, true).on(IconButton.CLICK, () => {
      Event.emit('feature.center', feature);
    }).getElement(), listItem.lastElementChild);
  }

  getListItemLabel (feature) {
    return feature.getDistinctName();
  }

  getListItemHint (feature) {
    return feature.getHint();
  }

  onHover (feature) {
    super.onHover(feature);

    Event.emit('features.selected', feature ? [feature] : null);
  }

  onOpen (feature) {
    super.onOpen(feature);

    Event.emit('feature.edit', feature);
  }

  onDelete (feature) {
    super.onDelete(feature);

    this.featureModel.removeFeature(feature);
  }
}

module.exports = FeatureList;
