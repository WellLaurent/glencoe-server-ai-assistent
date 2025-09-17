const Event = require('../../../../../lib/glencoe-lib').Event;

const SideBarList = require('../SideBarList');

class AtomicSetsList extends SideBarList {
  constructor (featureModel) {
    super();

    this.element.classList.add(SideBarList.MULTILINE);

    this.featureModel = featureModel;

    this.setItems(featureModel && featureModel.getAtomicSets());
  }

  getListItemLabel (atomicSet) {
    return atomicSet.map(feature => feature.getDistinctName()).join(', ');
  }

  getListItemHint (atomicSet) {
    return `${super.getListItemHint(atomicSet)} [${t('Size')}: ${atomicSet.length}]`;
  }

  onHover (atomicSet) {
    super.onHover(atomicSet);

    Event.emit('features.selected', atomicSet || null);
  }
}

module.exports = AtomicSetsList;
