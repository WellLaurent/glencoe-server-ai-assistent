const fs = require('fs');
const http = require('http');
const path = require('path');

const Handlebars = require('handlebars');
const Polyglot = require('node-polyglot');

const DEFAULT_LOCALE = 'en-US';

const POLYGLOT = {
  [DEFAULT_LOCALE]: new Polyglot({
    locale: DEFAULT_LOCALE,
    phrases: require('./locales/en-US')
  }),
  'de-DE': new Polyglot({
    locale: 'de-DE',
    phrases: require('./locales/de-DE')
  })
};

const SUPPORTED_LOCALES = Object.keys(POLYGLOT);

const WEBAPP_TEMPLATE_PATH = path.join(path.dirname(require.main.filename), '..', 'webapp', 'index.hbs'); // path is incorrect if this module gets required by mocha test files
const renderIndexFile = fs.existsSync(WEBAPP_TEMPLATE_PATH) ? Handlebars.compile(fs.readFileSync(WEBAPP_TEMPLATE_PATH).toString()) : () => null;

exports.getIndexFile = function (request, nonce) {
  const locale = exports.getMatchingLocale(request);

  return renderIndexFile({
    locale,
    nonce,
    phrases: JSON.stringify(POLYGLOT[locale].phrases),
    supportedLocales: JSON.stringify(SUPPORTED_LOCALES)
  });
};

exports.td = function (...args) {
  return POLYGLOT[DEFAULT_LOCALE].t(...args);
};

exports.t = function (requestOrLocale, ...args) {
  let locale = requestOrLocale;
  if (requestOrLocale instanceof http.IncomingMessage) {
    locale = exports.getMatchingLocale(requestOrLocale);
  }

  return (POLYGLOT[locale] || POLYGLOT[DEFAULT_LOCALE]).t(...args);
};

exports.getMatchingLocale = function (request) {
  const LOCALE_TAG_DELIMITER = '-';

  const locale = request.cookies.LOCALE;
  if (locale && SUPPORTED_LOCALES.includes(locale)) {
    return locale;
  }

  const userLocales = getUserLocales(request);

  for (let i = 0, n = userLocales.length; i < n; i++) {
    const userLocale = userLocales[i];

    if (SUPPORTED_LOCALES.includes(userLocale)) {
      return userLocale;
    }

    if (userLocale.includes(LOCALE_TAG_DELIMITER)) {
      const primaryLanguage = userLocale.substring(0, userLocale.indexOf(LOCALE_TAG_DELIMITER));

      for (const supportedLocale of SUPPORTED_LOCALES) {
        if (supportedLocale.startsWith(primaryLanguage)) {
          return supportedLocale;
        }
      }
    }
  }

  return DEFAULT_LOCALE;
};

function getUserLocales (request) {
  const acceptLanguage = request.get('Accept-Language');
  if (acceptLanguage) {
    return acceptLanguage.split(',').map(locale => {
      const qualitySeparatorIndex = locale.indexOf(';');
      return qualitySeparatorIndex === -1 ? locale : locale.substring(0, qualitySeparatorIndex);
    });
  } else {
    return [];
  }
}

exports.CONTEXT = 'userLocale';
