const hash = require("js-sha3").sha3_512;

const Logger = require("./Logger");

exports.isValid = function (license) {	// TODO: check once in a while, maybe toggle logger flag then
	if (!license) {
		return false;
	}

	let now = new Date();
	let currentYear = now.getFullYear().toString();

	if (checkHash(currentYear, license)) {
		return true;
	}
	else {
		let firstQuarter = now.getMonth() < 3;
		let lastYear = (now.getFullYear() - 1).toString();

		if (firstQuarter && checkHash(lastYear, license)) {
			return true;
		}
	}

	Logger.error("Invalid license. Please contact the publisher to renew your license.", false);
	return false;
};

function checkHash(year, license) {
	return hash(`Math.max.apply(null,${[...`${year.substring(year.length - 2)}${year.substring(0, year.length - 2)}`]});`) === license;
}
