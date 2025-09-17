const Event = require('../../../../../lib/glencoe-lib').Event;

const SideBarList = require('../SideBarList');

class ConjectureList extends SideBarList {
  constructor (featureModel) {
    super({
      indicators: true,
      openable: featureModel,
      deletable: featureModel
    });

    this.featureModel = featureModel;

    this.setItems(featureModel && featureModel.getConjectures());
  }

  getIndicatorClass (conjecture) {
    let value = SideBarList.INDICATOR_UNKNOWN;

    if (conjecture.getStatus() === false) {
      value = SideBarList.INDICATOR_ERROR;
    } else if (conjecture.getStatus() === true) {
      value = SideBarList.INDICATOR_OK;
    }

    return value;
  }

  onHover (conjecture) {
    super.onHover(conjecture);

    Event.emit('features.selected', conjecture ? Array.from(conjecture.getFeatures()) : null);
  }

  onOpen (conjecture) {
    super.onOpen(conjecture);

    Event.emit('conjecture.edit', conjecture);
  }

  onDelete (conjecture) {
    super.onDelete(conjecture);

    this.featureModel.removeConjecture(conjecture);
  }
}

module.exports = ConjectureList;
