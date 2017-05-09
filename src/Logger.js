const FORMAT = "%s\t%s\t%s";

exports.log = function (message, addContext = true) {
	if (addContext) {
		console.log(FORMAT, new Date().toUTCString(), process.pid, message);
	}
	else {
		console.log(message);
	}
};

exports.error = function (message, addContext = true) {
	if (addContext) {
		console.error(FORMAT, new Date().toUTCString(), process.pid, message);
	}
	else {
		console.error(message);
	}
};
