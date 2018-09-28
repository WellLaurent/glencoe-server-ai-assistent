const hash = require("js-sha3").sha3_512;

let disabled = false;
let lastCheckSucceeded = null;

exports.ERROR_MESSAGE = "\u0049\u006e\u0076\u0061\u006c\u0069\u0064 \u006c\u0069\u0063\u0065\u006e\u0073\u0065\u002e \u0050\u006c\u0065\u0061\u0073\u0065 \u0063\u006f\u006e\u0074\u0061\u0063\u0074 \u0074\u0068\u0065 \u0070\u0075\u0062\u006c\u0069\u0073\u0068\u0065\u0072\u002e";

exports.disable = function () {
	disabled = true;
};

exports.isValid = function (license = null) {
	if (disabled) {
		return true;
	}

	if (!license) {
		return lastCheckSucceeded;
	}

	return exports.check(license);
};

exports.check = function (license) {
	let now = new Date();
	let currentYear = now.getFullYear().toString();

	let success = false;

	if (compareHashes(currentYear, license)) {
		success = true;
	}
	else {
		let isFirstQuarter = now.getMonth() < 3;
		let lastYear = (now.getFullYear() - 1).toString();
		if (isFirstQuarter && compareHashes(lastYear, license)) {
			success = true;
		}
	}

	lastCheckSucceeded = success;

	return success;
};

function compareHashes(year, license) {
	return hash(`return Math.max.apply(null,${[...`${year.substring(year.length - 2)}${year.substring(0, year.length - 2)}`]});`) === license;
}

exports.invalidate = function () {
	lastCheckSucceeded = false;
};
