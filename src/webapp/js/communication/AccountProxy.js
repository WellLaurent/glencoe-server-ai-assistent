const GFMExporter = require('../../../lib/glencoe-lib').GFMExporter;

const EventEmitter = require('../common/EventEmitter');
const FetchUtils = require('./FetchUtils');
const Settings = require('../common/Settings');
const Toast = require('../common/Toast');

const ROUTE_WEBAPP = '/webapp';

const ROUTE_PREFIX = '/account';
const ROUTE_USER = `${ROUTE_PREFIX}/user`;
const ROUTE_SETTINGS = `${ROUTE_PREFIX}/settings`;
const ROUTE_FEATURE_MODEL = `${ROUTE_PREFIX}/featuremodel`;
const ROUTE_SIGNOFF = `${ROUTE_PREFIX}/signoff`;

const ROUTE_PREFIX_LOCAL = `${ROUTE_PREFIX}/local`;
const ROUTE_CREATE_ACCOUNT = `${ROUTE_PREFIX_LOCAL}/create`;
const ROUTE_REQUEST_ACTIVATION = `${ROUTE_PREFIX_LOCAL}/requestActivation`;
const ROUTE_ACTIVATE_ACCOUNT = `${ROUTE_PREFIX_LOCAL}/activate`;
const ROUTE_SIGNIN = `${ROUTE_PREFIX_LOCAL}/signin`;
const ROUTE_REQUEST_RESET_PASSWORD = `${ROUTE_PREFIX_LOCAL}/requestResetPassword`;
const ROUTE_RESET_PASSWORD = `${ROUTE_PREFIX_LOCAL}/resetPassword`;

const ROUTE_SIGNIN_WITH_GOOGLE = `${ROUTE_PREFIX}/google/signin`;

const gfmExporter = new GFMExporter();

let authenticationProviders = null;
let signedInUser = null;

const AccountProxy = EventEmitter.extend(module.exports);

AccountProxy.isEnabled = function () {
  return Array.isArray(authenticationProviders) && authenticationProviders.length > 0;
};

AccountProxy.getAuthenticationProviders = function () {
  return authenticationProviders;
};

AccountProxy.enable = async function () {
  try {
    const response = await fetch(ROUTE_PREFIX, FetchUtils.getConfig());
    const result = await check(response);
    authenticationProviders = result;
    if (AccountProxy.isEnabled()) {
      AccountProxy.emit(AccountProxy.ENABLED, authenticationProviders);
    }
  } catch (error) {
    authenticationProviders = null;
  }
};

AccountProxy.isSignedIn = function () {
  return signedInUser !== null;
};

AccountProxy.getUser = function () {
  return signedInUser;
};

AccountProxy.getUserName = function () {
  return signedInUser ? signedInUser.email : null;
};

AccountProxy.getAuthenticationProvider = function () {
  return signedInUser.authenticationProvider;
};

AccountProxy.fetchUser = async function () {
  try {
    const response = await fetch(ROUTE_USER, FetchUtils.getConfig());
    const result = await check(response);
    signedInUser = result;
  } catch (error) {
    signedInUser = null;
  } finally {
    AccountProxy.emit(AccountProxy.SIGN_IN, AccountProxy.isSignedIn());
  }
};

AccountProxy.hasSettings = function () {
  return signedInUser && signedInUser.settings;
};

AccountProxy.getSettings = function () {
  return signedInUser && signedInUser.settings ? signedInUser.settings : null;
};

AccountProxy.updateSettings = function () {
  if (AccountProxy.isSignedIn()) {
    const accountSettings = AccountProxy.getSettings();
    const localSettings = Settings.exportLocalSettings();

    if (!accountSettings) {
      AccountProxy.storeSettings(localSettings);
    } else {
      let updated = false;

      for (const key in localSettings) {
        if (!(key in accountSettings)) {
          accountSettings[key] = localSettings[key];
          updated = true;
        }
      }

      if (updated) {
        AccountProxy.storeSettings(accountSettings);
      }
    }
  }
};

AccountProxy.storeSettings = async function (settings) {
  if (AccountProxy.isSignedIn()) {
    try {
      const response = await fetch(ROUTE_SETTINGS, FetchUtils.getConfig('POST', JSON.stringify(settings)));
      AccountProxy.fetchUser();
      await check(response);
    } catch (error) {
      showErrorToast(error);
    }
  }
};

AccountProxy.restoreFeatureModels = function () {
  const result = {};

  if (signedInUser && signedInUser.featureModels) {
    signedInUser.featureModels.forEach(document => {
      result[getFeatureModelId(document)] = JSON.stringify(document.gfm);
    });
  }

  return result;
};

AccountProxy.storeFeatureModel = async function (featureModel) {
  if (AccountProxy.isSignedIn()) {
    try {
      const response = await fetch(ROUTE_FEATURE_MODEL, FetchUtils.getConfig('POST', gfmExporter.export(featureModel)));
      AccountProxy.fetchUser();
      await check(response);
    } catch (error) {
      showErrorToast(error);
    }
  }
};

AccountProxy.deleteFeatureModel = async function (id) {
  if (AccountProxy.isSignedIn() && AccountProxy.hasFeatureModel(id)) {
    try {
      const response = await fetch(`${ROUTE_FEATURE_MODEL}/${id}`, FetchUtils.getConfig('DELETE'));
      AccountProxy.fetchUser();
      await check(response);
    } catch (error) {
      showErrorToast(error);
    }
  }
};

AccountProxy.hasFeatureModel = function (id) {
  if (signedInUser) {
    return signedInUser.featureModels.some(document => getFeatureModelId(document) === id);
  }

  return false;
};

function getFeatureModelId (document) {
  return document.gfm.id;
}

AccountProxy.deleteAccount = async function () {
  if (AccountProxy.isSignedIn()) {
    try {
      const response = await fetch(ROUTE_USER, FetchUtils.getConfig('DELETE'));
      await check(response);
      AccountProxy.signOff();
    } catch (error) {
      showErrorToast(error);
      AccountProxy.fetchUser();
    }
  }
};

AccountProxy.local = {};

AccountProxy.local.createAccount = async function (email, password) {
  const response = await fetch(ROUTE_CREATE_ACCOUNT, FetchUtils.getConfig('POST', JSON.stringify({ email, password })));
  await check(response);
};

AccountProxy.local.requestActivation = async function (email) {
  const response = await fetch(ROUTE_REQUEST_ACTIVATION, FetchUtils.getConfig('POST', JSON.stringify({ email })));
  await check(response);
};

AccountProxy.local.activateAccount = async function (email, activationCode) {
  const response = await fetch(ROUTE_ACTIVATE_ACCOUNT, FetchUtils.getConfig('POST', JSON.stringify({ email, activationCode })));
  await check(response);
};

AccountProxy.local.signIn = async function (email, password) {
  const response = await fetch(ROUTE_SIGNIN, FetchUtils.getConfig('POST', JSON.stringify({ email, password })));
  await check(response);
};

AccountProxy.local.requestResetPassword = async function (email) {
  const response = await fetch(ROUTE_REQUEST_RESET_PASSWORD, FetchUtils.getConfig('POST', JSON.stringify({ email })));
  await check(response);
};

AccountProxy.local.resetPassword = async function (email, password, resetCode) {
  const response = await fetch(ROUTE_RESET_PASSWORD, FetchUtils.getConfig('POST', JSON.stringify({ email, password, resetCode })));
  await check(response);
};

AccountProxy.google = {};

AccountProxy.google.signIn = function () {
  window.location.href = ROUTE_SIGNIN_WITH_GOOGLE;
};

AccountProxy.signOff = function () {
  window.location.href = ROUTE_SIGNOFF;
};

AccountProxy.reload = function () {
  window.location.href = ROUTE_WEBAPP;
};

async function check (response) {
  let body = await response.clone().text();
  let bodyIsJSON = false;

  try {
    body = JSON.parse(body);
    bodyIsJSON = true;
  } catch (error) {
    // intentionally left blank
  }

  if (!response.ok) {
    throw new Error(bodyIsJSON ? body.message : body);
  }

  return body;
}

function showErrorToast (error) {
  Toast.showError(error.message, t('Account'));
}

AccountProxy.ENABLED = 'GLENCOE_ACCOUNTPROXY_ENABLED';
AccountProxy.SIGN_IN = 'GLENCOE_ACCOUNTPROXY_SIGN_IN';
