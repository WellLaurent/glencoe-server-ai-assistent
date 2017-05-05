const FORMAT = "%s\t%s\t%s";

exports.log = function (message) {
	console.log(FORMAT, new Date().toUTCString(), process.pid, message);
};

exports.error = function (message) {
	console.error(FORMAT, new Date().toUTCString(), process.pid, message);
};
