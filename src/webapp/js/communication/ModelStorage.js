const glencoe = require('../../../lib/glencoe-lib');
const Event = glencoe.Event;
const FeatureModel = glencoe.FeatureModel;

const AccountProxy = require('./AccountProxy');
const DemoModelLoader = require('./DemoModelLoader');
const FileUtils = require('../common/FileUtils');
const Settings = require('../common/Settings');

exports.store = function (featureModel, update = true) {
  if (!(featureModel instanceof FeatureModel)) {
    throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
  }

  if (DemoModelLoader.isDemoModel(featureModel)) {
    return;
  }

  if (AccountProxy.isSignedIn() && update) {
    setTimeout(() => { // delay updates in relation to a document creation in order to make sure a former creation has been completed
      store(featureModel);
    }, 2000);
  } else {
    store(featureModel);
  }
};

function store (featureModel) {
  (AccountProxy.isSignedIn() ? AccountProxy : Settings).storeFeatureModel(featureModel);
}

exports.restore = function () {
  const featureModels = (AccountProxy.isSignedIn() ? AccountProxy : Settings).restoreFeatureModels();

  let files = [];
  for (const id in featureModels) {
    files.push(FileUtils.createFile(featureModels[id], `${id}.json`, 'application/json'));
  }

  if (files.length > 0) {
    Event.emit('files.loaded', files, false, false);
  }

  // upload locally stored models to server and delete them in local storage
  if (AccountProxy.isSignedIn()) {
    const localFeatureModels = Settings.restoreFeatureModels();

    files = [];
    for (const id in localFeatureModels) {
      if (!(id in featureModels)) {
        files.push(FileUtils.createFile(localFeatureModels[id], `${id}.json`, 'application/json'));
        Settings.deleteFeatureModel(id);
      }
    }

    if (files.length > 0) {
      Event.emit('files.loaded', files, false, true);
    }
  }
};

exports.delete = function (featureModel) {
  (AccountProxy.isSignedIn() ? AccountProxy : Settings).deleteFeatureModel(featureModel.getId());
};
