const hash = require("js-sha3").sha3_512;

const Logger = require("./Logger");

let awaitingFirstCheck = true;
let lastCheckSucceeded = false;

exports.ERROR_MESSAGE = "Invalid license. Please contact the publisher.";

exports.isValid = function (license = null) {
	if (!license) {
		if (awaitingFirstCheck) {
			return false;
		}
		else if (lastCheckSucceeded) {
			return true;
		}
	}

	if (check(license)) {
		return true;
	}
	else {
		Logger.error(exports.ERROR_MESSAGE, !license);
		return false;
	}
};

function check(license) {
	let now = new Date();
	let currentYear = now.getFullYear().toString();

	let success = false;

	if (compareHashes(currentYear, license)) {
		success = true;
	}
	else {
		let firstQuarter = now.getMonth() < 3;
		let lastYear = (now.getFullYear() - 1).toString();
		if (firstQuarter && compareHashes(lastYear, license)) {
			success = true;
		}
	}

	awaitingFirstCheck = false;
	lastCheckSucceeded = success;

	return success;
}

function compareHashes(year, license) {
	return hash(`Math.max.apply(null,${[...`${year.substring(year.length - 2)}${year.substring(0, year.length - 2)}`]});`) === license;
}
