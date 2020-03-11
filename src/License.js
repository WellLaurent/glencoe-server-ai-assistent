const crypto = require("crypto");

const Logger = require("./Logger");

const iv = Buffer.from([0x41, 0xb6, 0xf4, 0x32, 0xa5, 0x3e, 0x66, 0x26, 0x31, 0xb2, 0xf7, 0xb0, 0xdb, 0x14, 0xec, 0xdc]);
const code = crypto.scryptSync("Math.max.apply(n,m)", iv, 24);

let disabled = false;
let isValid = null;
let expirationDate = null;

exports.ERROR_MESSAGE = "Invalid or expired license. Please contact the administrator.";

exports.disable = function () {
	disabled = true;
};

exports.isValid = function (key = null) {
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

exports.check = function (key) {
	try {
		let decipher = crypto.createDecipheriv("aes-192-cbc", code, iv);
		let decrypted = decipher.update(key, "hex", "utf8");
		decrypted += decipher.final("utf8");

		let [yyyy, mm, dd] = decrypted.split("#");
		expirationDate = new Date(Date.parse(`${yyyy}-${mm}-${dd}`));

		isValid = Date.now() <= expirationDate.getTime();
	}
	catch (error) {
		Logger.error(`License check failed: ${error.message}`);
		isValid = false;
	}

	return isValid;
};

exports.invalidate = function () {
	isValid = false;
};
