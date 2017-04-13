exports.log = function (message) {
	console.log("%s    %s    %s", new Date().toUTCString(), process.pid, message);
};

exports.error = function (message) {
	console.error("%s    %s    %s", new Date().toUTCString(), process.pid, message);
};
