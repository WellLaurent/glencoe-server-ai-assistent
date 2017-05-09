const parseArguments = require("minimist");
const fs = require("fs");

const Logger = require("./Logger");
const HTTPServer = require("./http/HTTPServer");
const HTTPSServerCredentials = require("./http/HTTPSServerCredentials");
const HTTPSServerConfiguration = require("./http/HTTPSServerConfiguration");

let args = null;

(function main() {
	args = parseArguments(process.argv.slice(2));

	if (args.help) {
		printUsage();
		process.exit();
	}

	let httpPort = getHTTPPort();

	let httpsConfiguration = getHTTPSConfiguration();
	if (!args.debug && !httpsConfiguration) {
		process.exit(1);
	}

	HTTPServer.start(httpPort, httpsConfiguration);
})();

function printUsage() {
	Logger.log("Usage: node Glencoe.js [--debug [PORT_NO]] [--cert PATH_TO_CERT --key PATH_TO_KEY]\n", false);
	Logger.log(`   --debug   Starts a single-process HTTP server if set. The port number may be given (Default: ${HTTPServer.DEFAULT_HTTP_PORT}).`, false);
	Logger.log(`             Otherwise starts a multi-process HTTPS server on port ${HTTPServer.DEFAULT_HTTPS_PORT} and a redirecting HTTP server on port ${HTTPServer.DEFAULT_HTTP_PORT}.`, false);
	Logger.log("   --cert    Path to SSL public certificate file for HTTPS in PEM format. Mandatory if --debug is not set.", false);
	Logger.log("   --key     Path to SSL private key file for HTTPS in PEM format. Mandatory if --debug is not set.", false);
}

function getHTTPPort() {
	return args.debug && Number.isInteger(args.debug) ? args.debug : HTTPServer.DEFAULT_HTTP_PORT;
}

function getHTTPSConfiguration() {
	let configuration = null;

	if (!args.debug) {
		try {
			let credentials = new HTTPSServerCredentials(getHTTPSPublicCertificate(), getHTTPSPrivateKey());
			configuration = new HTTPSServerConfiguration(getHTTPSPort(), credentials);
		}
		catch (error) {
			Logger.error(`Unable to read HTTPS configuration: ${error.message}`, false);
		}
	}

	return configuration;
}

function getHTTPSPort() {
	return HTTPServer.DEFAULT_HTTPS_PORT;
}

function getHTTPSPublicCertificate() {
	let publicCertificate = "";

	if (!args.debug) {
		if (!args.cert) {
			throw new Error("Setting --cert is mandatory if --debug is not set.");
		}
		else if (!fs.existsSync(args.cert)) {
			throw new Error(`Certificate file '${args.cert}' does not exist.`);
		}
		else {
			publicCertificate = fs.readFileSync(args.cert).toString();
		}
	}

	return publicCertificate;
}

function getHTTPSPrivateKey() {
	let privateKey = "";

	if (!args.debug) {
		if (!args.key) {
			throw new Error("Setting --key is mandatory if --debug is not set.");
		}
		else if (!fs.existsSync(args.key)) {
			throw new Error(`Key file '${args.key}' does not exist.`);
		}
		else {
			privateKey = fs.readFileSync(args.key).toString();
		}
	}

	return privateKey;
}
