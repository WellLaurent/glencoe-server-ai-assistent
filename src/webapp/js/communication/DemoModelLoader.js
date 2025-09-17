const Event = require('../../../lib/glencoe-lib').Event;

const FileUtils = require('../common/FileUtils');
const Settings = require('../common/Settings');
const Toast = require('../common/Toast');

const DEMO_MODEL_URL = '/webapp/Truck.gfm.json';
const DEMO_MODEL_TYPE = 'application/json';
const DEMO_MODEL_ID = 'ffffffff-ffff-ffff-ffff-fffdffffffff';

exports.shouldShowDemoModel = function () {
  return !Settings.isSet(Settings.SHOW_DEMO_MODEL) || Settings.get(Settings.SHOW_DEMO_MODEL);
};

exports.showDemoModel = async function () {
  const response = await fetch(DEMO_MODEL_URL);
  const result = response.ok ? await response.text() : null;
  if (result) {
    Event.emit('files.loaded', [FileUtils.createFile(result, DEMO_MODEL_URL, DEMO_MODEL_TYPE)], true, false);

    if (!Settings.isSet(Settings.SHOW_DEMO_MODEL)) {
      exports.showDemoModelDialog();
    }
  }
};

exports.showDemoModelDialog = function () {
  Toast.showDialog(`${t('ShowDemoModelOnStart')}?`, '', [
    [`<button class="cta">${t('Yes')}</button>`, function (instance, toast) {
      Toast.hide(toast);

      Settings.set(Settings.SHOW_DEMO_MODEL, true);
    }],
    [`<button>${t('No')}</button>`, function (instance, toast) {
      Toast.hide(toast);

      Settings.set(Settings.SHOW_DEMO_MODEL, false);
    }]
  ], { timeout: false });
};

exports.isDemoModel = function (featureModel) {
  return featureModel.getId() === DEMO_MODEL_ID;
};

exports.LOADED = 'GLENCOE_DEMOMODELLOADER_LOADED';
