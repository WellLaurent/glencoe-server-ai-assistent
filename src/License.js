const crypto = require("crypto");

const iv = Buffer.from([0x41, 0xb6, 0xf4, 0x32, 0xa5, 0x3e, 0x66, 0x26, 0x31, 0xb2, 0xf7, 0xb0, 0xdb, 0x14, 0xec, 0xdc]);
const decipher = crypto.createDecipheriv("aes-192-cbc", crypto.scryptSync("Math.max.apply(n,m)", iv, 24), iv);

let disabled = false;
let isValid = null;
let expirationDate = null;
let maximalConcurentUsers = null;

exports.ERROR_MESSAGE = "Invalid or expired license. Please contact the publisher.";

exports.disable = function () {
	disabled = true;
};

exports.isExpired = function (key = null) {
	if (disabled) {
		return true;
	}

	if (key) {
		isValid = exports.check(key);
	}

	return isValid;
};

exports.getExpirationDate = function () {
	if (disabled) {
		return null;
	}

	return expirationDate;
};

exports.getMaximalConcurentUsers = function () {
	if (disabled) {
		return null;
	}

	return maximalConcurentUsers;
};

exports.check = function (key) {
	try {
		let decrypted = decipher.update(key, "hex", "utf8");
		decrypted += decipher.final("utf8");

		let [yyyy, mm, dd, n] = decrypted.split("#");
		expirationDate = new Date(Date.parse(`${yyyy}-${mm}-${dd}`));
		maximalConcurentUsers = parseInt(n);

		isValid = Date.now() <= expirationDate.getTime();
	}
	catch (error) {
		isValid = false;
	}

	return isValid;
};

exports.invalidate = function () {
	isValid = false;
};
