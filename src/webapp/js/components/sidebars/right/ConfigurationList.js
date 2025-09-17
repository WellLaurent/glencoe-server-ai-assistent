const glencoe = require('../../../../../lib/glencoe-lib');
const ConfigurationStatus = glencoe.ConfigurationStatus;
const Event = glencoe.Event;

const Detector = require('../../../common/Detector');
const IconButton = require('../../IconButton');
const SideBarList = require('../SideBarList');
const Toast = require('../../../common/Toast');

class ConfigurationList extends SideBarList {
  constructor (featureModel) {
    super({
      selectable: true,
      unselectable: true,
      openable: true,
      editable: true,
      deletable: true,
      indicators: true
    });

    this.setModel(featureModel);
  }

  setModel (featureModel) {
    this.featureModel = featureModel;

    this.setItems(featureModel && featureModel.getConfigurations());
  }

  createListItem (configuration) {
    const listItem = super.createListItem(configuration);

    listItem.insertBefore(new IconButton('content_copy', t('Clone'), false, false, true).on(IconButton.CLICK, () => {
      this.addClonedConfiguration(configuration);
    }).getElement(), listItem.lastElementChild);

    return listItem;
  }

  addClonedConfiguration (configuration) {
    this.featureModel.addConfiguration(configuration.clone(this.featureModel));
  }

  getIndicatorClass (configuration) {
    if (configuration.getStatus() === ConfigurationStatus.BUILDABLE) {
      return SideBarList.INDICATOR_OK;
    } else if (configuration.getStatus() === ConfigurationStatus.INCOMPLETE) {
      return SideBarList.INDICATOR_PROGRESS;
    } else if (configuration.getStatus() === ConfigurationStatus.INVALID) {
      return SideBarList.INDICATOR_ERROR;
    } else {
      return super.getIndicatorClass(configuration);
    }
  }

  onListItemLabelChanged (configuration, newListItemLabel) {
    super.onListItemLabelChanged(configuration, newListItemLabel);

    try {
      configuration.setName(newListItemLabel);
      return true;
    } catch (error) {
      Toast.showError(error.message, configuration.getName());
      return false;
    }
  }

  onSelect (configuration) {
    super.onSelect(configuration);

    Event.emit('configuration.selected', configuration);
  }

  onOpen (configuration) {
    super.onOpen(configuration);

    if (Detector.isMobileDevice()) {
      this.addClonedConfiguration(configuration);
    }
  }

  onDelete (configuration) {
    super.onDelete(configuration);

    this.featureModel.removeConfiguration(configuration);
  }
}

module.exports = ConfigurationList;
