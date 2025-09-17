const glencoe = require('../../../lib/glencoe-lib');
const Common = glencoe.Common;
const GFMExporter = glencoe.GFMExporter;

const AccountProxy = require('../communication/AccountProxy');

const BUFFER_TIMEOUT = 2000;

const gfmExporter = new GFMExporter();

exports.ASK_FOR_MODEL_LOCKING = 'ASK_FOR_MODEL_LOCKING';
exports.CLONE_ON_MODEL_LOCKING = 'CLONE_ON_MODEL_LOCKING';
exports.LEFT_SIDEBAR_TAB = 'LEFT_SIDEBAR_TAB';
exports.LOCALE = 'LOCALE';
exports.MODEL_LOCKING_DIALOG_SHOWN = 'MODEL_LOCKING_DIALOG_SHOWN';
exports.PREFERRED_SOLVER = 'PREFERRED_SOLVER';
exports.PSEUDONYMIZE_EXPORTS = 'PSEUDONYMIZE_EXPORTS';
exports.RIGHT_SIDEBAR_TAB = 'RIGHT_SIDEBAR_TAB';
exports.SHOW_DEMO_MODEL = 'SHOW_DEMO_MODEL';
exports.SHOW_LEFT_SIDEBAR = 'SHOW_LEFT_SIDEBAR';
exports.SHOW_RIGHT_SIDEBAR = 'SHOW_RIGHT_SIDEBAR';
exports.STORED_MODELS = 'STORED_MODELS';

exports.set = function (key, value) {
  if (typeof key !== 'string') {
    throw new TypeError("Argument 'key' must be of type 'string'");
  }

  if (AccountProxy.isSignedIn()) {
    setAccountSetting(key, value);
  } else {
    setLocalSetting(key, value);
  }
};

let bufferedAccountSettings = null;

function setAccountSetting (key, value) {
  if (!bufferedAccountSettings) {
    bufferedAccountSettings = Common.cloneJSON(AccountProxy.hasSettings() ? AccountProxy.getSettings() : exports.exportLocalSettings());
  }
  bufferedAccountSettings[key] = value;

  setTimeout(storeBufferedSettings, BUFFER_TIMEOUT);
}

function storeBufferedSettings () {
  if (bufferedAccountSettings) {
    AccountProxy.storeSettings(bufferedAccountSettings);
    bufferedAccountSettings = null;
  }
}

function setLocalSetting (key, value) {
  window.localStorage.setItem(key, typeof value === 'object' ? JSON.stringify(value) : value);
}

exports.isSet = function (key) {
  return exports.get(key) !== null;
};

exports.get = function (key) {
  if (typeof key !== 'string') {
    throw new TypeError("Argument 'key' must be of type 'string'");
  }

  return AccountProxy.isSignedIn() ? getAccountSetting(key) : getLocalSetting(key);
};

function getAccountSetting (key) {
  if (bufferedAccountSettings) {
    return bufferedAccountSettings[key];
  }
  if (AccountProxy.hasSettings()) {
    return AccountProxy.getSettings()[key];
  } else {
    return getLocalSetting(key);
  }
}

function getLocalSetting (key) {
  let value = window.localStorage.getItem(key);

  try {
    value = JSON.parse(value);
  } catch (error) {
    // intentionally left blank
  }

  return value;
}

exports.exportLocalSettings = function () {
  const settings = {};

  settings[exports.ASK_FOR_MODEL_LOCKING] = getLocalSetting(exports.ASK_FOR_MODEL_LOCKING);
  settings[exports.CLONE_ON_MODEL_LOCKING] = getLocalSetting(exports.CLONE_ON_MODEL_LOCKING);
  settings[exports.LEFT_SIDEBAR_TAB] = getLocalSetting(exports.LEFT_SIDEBAR_TAB);
  settings[exports.LOCALE] = getLocalSetting(exports.LOCALE);
  settings[exports.MODEL_LOCKING_DIALOG_SHOWN] = getLocalSetting(exports.MODEL_LOCKING_DIALOG_SHOWN);
  settings[exports.PREFERRED_SOLVER] = getLocalSetting(exports.PREFERRED_SOLVER);
  settings[exports.PSEUDONYMIZE_EXPORTS] = getLocalSetting(exports.PSEUDONYMIZE_EXPORTS);
  settings[exports.RIGHT_SIDEBAR_TAB] = getLocalSetting(exports.RIGHT_SIDEBAR_TAB);
  settings[exports.SHOW_DEMO_MODEL] = getLocalSetting(exports.SHOW_DEMO_MODEL);
  settings[exports.SHOW_LEFT_SIDEBAR] = getLocalSetting(exports.SHOW_LEFT_SIDEBAR);
  settings[exports.SHOW_RIGHT_SIDEBAR] = getLocalSetting(exports.SHOW_RIGHT_SIDEBAR);
  // do not export STORED_MODELS since they are stored via AccountProxy while being signed-in

  return settings;
};

exports.storeFeatureModel = function (featureModel) {
  const storedModels = getLocalSetting(exports.STORED_MODELS);
  storedModels[featureModel.getId()] = gfmExporter.export(featureModel);
  setLocalSetting(exports.STORED_MODELS, storedModels);
};

exports.deleteFeatureModel = function (id) {
  const storedModels = getLocalSetting(exports.STORED_MODELS);
  delete storedModels[id];
  setLocalSetting(exports.STORED_MODELS, storedModels);
};

exports.restoreFeatureModels = function () {
  return getLocalSetting(exports.STORED_MODELS);
};

(function setDefaults () {
  if (getLocalSetting(exports.ASK_FOR_MODEL_LOCKING) === null) {
    setLocalSetting(exports.ASK_FOR_MODEL_LOCKING, true);
  }

  if (getLocalSetting(exports.CLONE_ON_MODEL_LOCKING) === null) {
    setLocalSetting(exports.CLONE_ON_MODEL_LOCKING, false);
  }

  if (getLocalSetting(exports.LEFT_SIDEBAR_TAB) === null) {
    setLocalSetting(exports.LEFT_SIDEBAR_TAB, 'IMPORT');
  }

  // LOCALE gets initialized in I18N

  if (getLocalSetting(exports.MODEL_LOCKING_DIALOG_SHOWN) === null) {
    setLocalSetting(exports.MODEL_LOCKING_DIALOG_SHOWN, false);
  }

  if (getLocalSetting(exports.PREFERRED_SOLVER) === null) {
    setLocalSetting(exports.PREFERRED_SOLVER, 'MINISAT');
  }

  if (getLocalSetting(exports.PSEUDONYMIZE_EXPORTS) === null) {
    setLocalSetting(exports.PSEUDONYMIZE_EXPORTS, false);
  }

  if (getLocalSetting(exports.RIGHT_SIDEBAR_TAB) === null) {
    setLocalSetting(exports.RIGHT_SIDEBAR_TAB, 'METRICS');
  }

  if (getLocalSetting(exports.SHOW_LEFT_SIDEBAR) === null) {
    setLocalSetting(exports.SHOW_LEFT_SIDEBAR, true);
  }

  if (getLocalSetting(exports.SHOW_RIGHT_SIDEBAR) === null) {
    setLocalSetting(exports.SHOW_RIGHT_SIDEBAR, false);
  }

  if (getLocalSetting(exports.STORED_MODELS) === null) {
    setLocalSetting(exports.STORED_MODELS, {});
  }
})();
