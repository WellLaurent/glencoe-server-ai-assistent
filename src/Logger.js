exports.log = function (message) {
	console.log("%s\t%s\t%s", new Date().toUTCString(), process.pid, message);
};

exports.error = function (message) {
	console.error("%s\t%s\t%s", new Date().toUTCString(), process.pid, message);
};
