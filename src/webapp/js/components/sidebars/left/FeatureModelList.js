const glencoe = require('../../../../../lib/glencoe-lib');
const Event = glencoe.Event;
const FeatureModel = glencoe.FeatureModel;

const SideBarList = require('../SideBarList');
const IconButton = require('../../IconButton');
const Toast = require('../../../common/Toast');

class FeatureModelList extends SideBarList {
  constructor () {
    super({
      editable: true,
      deletable: true,
      indicators: true
    });

    this.element.classList.add('featureModelList');

    Event.on(FeatureModel.MODIFIED, () => {
      this.updateItems();
    });
  }

  createListItem (featureModel) {
    const listItem = super.createListItem(featureModel);

    this.enableCloneByMouse(listItem, featureModel);

    return listItem;
  }

  enableCloneByMouse (listItem, featureModel) {
    listItem.insertBefore(new IconButton('content_copy', t('Clone'), false, false, true).on(IconButton.CLICK, () => {
      featureModel.clone();
    }).getElement(), listItem.lastElementChild);
  }

  getIndicatorClass (featureModel) {
    if (featureModel.isConsistent() === false) {
      return SideBarList.INDICATOR_ERROR;
    } else if (featureModel.isConsistent() === true) {
      return SideBarList.INDICATOR_OK;
    } else {
      return super.getIndicatorClass(featureModel);
    }
  }

  getListItemLabel (featureModel) {
    return featureModel.getName();
  }

  onListItemLabelChanged (featureModel, newListItemLabel) {
    super.onListItemLabelChanged(featureModel, newListItemLabel);

    try {
      featureModel.setName(newListItemLabel);
      return true;
    } catch (error) {
      Toast.showError(error.message, featureModel.getName());
      return false;
    }
  }

  onClick (featureModel) {
    super.onClick(featureModel);

    this.emit(FeatureModelList.CLICKED, featureModel);
  }

  onDelete (featureModel) {
    super.onDelete(featureModel);

    this.emit(FeatureModelList.DELETED, featureModel);
  }
}

FeatureModelList.CLICKED = 'GLENCOE_FEATUREMODELLIST_CLICKED';
FeatureModelList.DELETED = 'GLENCOE_FEATUREMODELLIST_DELETED';

module.exports = FeatureModelList;
