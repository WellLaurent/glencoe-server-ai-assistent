const Event = require('../../../../../lib/glencoe-lib').Event;

const SideBarList = require('../SideBarList');

class ConstraintList extends SideBarList {
  constructor (featureModel) {
    super({
      openable: featureModel && !featureModel.isLocked(),
      deletable: featureModel && !featureModel.isLocked()
    });

    this.featureModel = featureModel;
  }

  onHover (constraint) {
    super.onHover(constraint);

    Event.emit('features.selected', constraint ? Array.from(constraint.getFeatures()) : null);
  }

  onOpen (constraint) {
    super.onOpen(constraint);

    Event.emit('constraint.edit', constraint);
  }

  onDelete (constraint) {
    super.onDelete(constraint);

    this.featureModel.removeConstraint(constraint);
  }
}

ConstraintList.OPEN = 'GLENCOE_CONSTRAINTLIST_OPEN';

module.exports = ConstraintList;
