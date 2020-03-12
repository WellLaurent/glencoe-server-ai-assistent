const http = require("http");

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

const PHRASES = Object.keys(POLYGLOT[DEFAULT_LOCALE].phrases);

exports.has = function (phrase) {
	return PHRASES.includes(phrase);
};

exports.td = function (...args) {
	return POLYGLOT[DEFAULT_LOCALE].t(...args);
};

exports.t = function (requestOrUserLocale, ...args) {
	let userLocale = requestOrUserLocale;
	if (requestOrUserLocale instanceof http.IncomingMessage) {	// TODO: test
		userLocale = exports.getUserLocale(requestOrUserLocale);
	}

	let polyglot = POLYGLOT[userLocale] || POLYGLOT[DEFAULT_LOCALE];
	return polyglot.t(...args);
};

exports.getUserLocale = function (request) {
	let userLocale = request.get("Accept-Language");
	let firstComma = userLocale.indexOf(",");
	if (firstComma !== -1) {
		userLocale = userLocale.substring(0, firstComma);
	}
	return userLocale;
};

exports.CONTEXT = "userLocale";
