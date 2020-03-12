const Polyglot = require("node-polyglot");

const DEFAULT_LOCALE = "en-US";

const LOCALES = {
	[DEFAULT_LOCALE]: new Polyglot({
		locale: DEFAULT_LOCALE,
		phrases: require("./locales/en-US")
	}),
	"de-DE": new Polyglot({
		locale: "de-DE",
		phrases: require("./locales/de-DE")
	})
};

const PHRASES = Object.keys(LOCALES[DEFAULT_LOCALE].phrases);

exports.has = function (phrase) {
	return PHRASES.includes(phrase);
};

exports.td = function (...args) {
	return LOCALES[DEFAULT_LOCALE].t(...args);
};

exports.t = function (request, ...args) {
	let userLocales = request.get("Accept-Language");

	let firstComma = userLocales.indexOf(",");
	if (firstComma !== -1) {
		userLocales = userLocales.substring(0, firstComma);
	}

	let polyglot = LOCALES[userLocales] || LOCALES[DEFAULT_LOCALE];
	return polyglot.t(...args);
};
