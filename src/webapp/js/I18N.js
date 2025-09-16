const Cookies = require('js-cookie');

const AccountProxy = require('./communication/AccountProxy');
const EventEmitter = require('./common/EventEmitter');
const Settings = require('./common/Settings');

const I18N = EventEmitter.extend(module.exports);

I18N.setLocale = function (locale) {
  if (I18N.getSupportedLocales().includes(locale)) {
    const shouldReload = locale !== I18N.getLocale();

    Settings.set(Settings.LOCALE, locale);
    Cookies.set('LOCALE', locale, { expires: 365 });

    if (shouldReload) {
      AccountProxy.reload();
    }
  }
};

I18N.getLocale = function () {
  return Settings.get(Settings.LOCALE);
};

I18N.getSupportedLocales = function () {
  return (window.GLENCOE && window.GLENCOE.SUPPORTED_LOCALES) || [];
};

I18N.getPhrases = function () {
  return (window.GLENCOE && window.GLENCOE.PHRASES) || {};
};

I18N.getPluralRules = function () {
  return {
    pluralTypes: {
      trivalent: function (n) {
        if (n === 0 || n === 1) {
          return n;
        }
        return 2;
      }
    },
    pluralTypeToLanguages: {
      trivalent: I18N.getSupportedLocales().map(locale => locale.substring(0, 2))
    }
  };
};

I18N.getDecimalSeparator = function () {
  const n = 1.1;
  return n.toLocaleString(I18N.getLocale()).substring(1, 2);
};

I18N.setLocale(document.documentElement.lang);
