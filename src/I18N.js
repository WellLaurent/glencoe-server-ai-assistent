const fs = require("fs");
const http = require("http");
const path = require("path");

const Handlebars = require("handlebars");
const Polyglot = require("node-polyglot");

const DEFAULT_LOCALE = "en-US";

const POLYGLOT = {
	[DEFAULT_LOCALE]: new Polyglot({
		locale: DEFAULT_LOCALE,
		phrases: require("./locales/en-US")
	}),
	"de-DE": new Polyglot({
		locale: "de-DE",
		phrases: require("./locales/de-DE")
	})
};

const SUPPORTED_LOCALES = Object.keys(POLYGLOT);

const renderIndexFile = Handlebars.compile(fs.readFileSync(path.join(path.dirname(require.main.filename), "webapp", "index.hbs")).toString());

exports.getIndexFile = function (request) {
	let locale = request.cookies.LOCALE;
	console.log(locale);	// TODO: remove
	if (!locale) {
		locale = exports.getMatchingLocale(request);
	}
	console.log(locale);	// TODO: remove

	return renderIndexFile({
		locale,
		supportedLocales: JSON.stringify(SUPPORTED_LOCALES),
		phrases: JSON.stringify(POLYGLOT[locale].phrases)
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
	const LOCALE_TAG_DELIMITER = "-";

	let userLocales = getUserLocales(request);

	for (let i = 0, n = userLocales.length; i < n; i++) {
		let userLocale = userLocales[i];

		if (SUPPORTED_LOCALES.includes(userLocale)) {
			return userLocale;
		}

		if (userLocale.includes(LOCALE_TAG_DELIMITER)) {
			let primaryLanguage = userLocale.substring(0, userLocale.indexOf(LOCALE_TAG_DELIMITER));

			for (let supportedLocale of SUPPORTED_LOCALES) {
				if (supportedLocale.startsWith(primaryLanguage)) {
					return supportedLocale;
				}
			}
		}
	}

	return DEFAULT_LOCALE;
};

function getUserLocales(request) {
	return request.get("Accept-Language").split(",").map(locale => {
		let qualitySeparatorIndex = locale.indexOf(";");
		return qualitySeparatorIndex === -1 ? locale : locale.substring(0, qualitySeparatorIndex);
	});
}

exports.CONTEXT = "userLocale";
