const chalk = require("chalk");

const FORMAT = "%s\t%s\t%s";

exports.log = function (message, addContext = true) {
	log(message, addContext);
};

exports.success = function (message, addContext = true) {
	log(message, addContext, chalk.green);
};

exports.error = function (message, addContext = true) {	// TODO: does not write to stderr?
	log(message, addContext, chalk.red);
};

function log(message, addContext = true, colorFunction = null) {
	if (typeof colorFunction === "function") {
		message = colorFunction(message);
	}

	if (addContext) {
		console.log(FORMAT, new Date().toUTCString(), process.pid, message);
	}
	else {
		console.log(message);
	}
}
