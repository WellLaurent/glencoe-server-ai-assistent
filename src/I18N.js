const httpContext = require("express-http-context");	// must be the first required module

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

exports.t = function (...args) {
	let userLocale = httpContext.get(exports.CONTEXT);
	console.log(userLocale);
	let polyglot = LOCALES[userLocale] || LOCALES[DEFAULT_LOCALE];
	return polyglot.t(...args);
};

exports.CONTEXT = "userLocale";
