const glencoe = require('../../../../../lib/glencoe-lib');
const Event = glencoe.Event;
const FeatureModel = glencoe.FeatureModel;

const Icon = require('../../Icon');

class LockIcon extends Icon {
  constructor (featureModel) {
    super('', 'lockIcon');

    this.featureModel = featureModel;

    this.onChangeLock(featureModel);

    Event.on(FeatureModel.LOCKED, this.onChangeLock.bind(this));
    Event.on(FeatureModel.UNLOCKED, this.onChangeLock.bind(this));
  }

  onChangeLock (featureModel) {
    if (featureModel === this.featureModel) {
      this.setId(featureModel.isLocked() ? 'lock' : '');
    }
  }
}

module.exports = LockIcon;
