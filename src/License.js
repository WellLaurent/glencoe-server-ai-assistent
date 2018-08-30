const hash = require("js-sha3").sha3_512;

let disabled = false;
let lastCheckSucceeded = null;

exports.ERROR_MESSAGE = "Invalid license. Please contact the publisher.";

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
	return hash(`Math.max.apply(null,${[...`${year.substring(year.length - 2)}${year.substring(0, year.length - 2)}`]});`) === license;	// TODO: search for obvious text in pkg
}
