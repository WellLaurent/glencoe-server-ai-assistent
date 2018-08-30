const fs = require("fs");
const parseArguments = require("minimist");

const License = require("./License");
const Logger = require("./Logger");
const CouchDB = require("./db/CouchDB");
const HTTPServer = require("./http/HTTPServer");
const HTTPSServerConfiguration = require("./http/HTTPSServerConfiguration");
const HTTPSServerCredentials = require("./http/HTTPSServerCredentials");

const CHECK_LICENSE_INTERVAL = 3 * 60 * 60 * 1000;

let args = null;

(function main() {
	args = parseArguments(process.argv.slice(2));

	if (args.help) {
		printUsage();
		process.exit();
	}

	let license = getLicense();
	if (!license) {
		process.exit(1);
	}

	if (!License.isValid(license)) {
		Logger.error(License.ERROR_MESSAGE, false);
		process.exit(1);
	}
	else {
		setInterval(checkLicense, CHECK_LICENSE_INTERVAL);
	}

	let httpPort = getHTTPPort();

	let httpsConfiguration = getHTTPSConfiguration();
	if (!args.http && !httpsConfiguration) {
		process.exit(1);
	}

	if (args.couch || args.redis || args.google) {
		let couchDBConnectionFile = getCouchDBConnectionFile();
		if (!couchDBConnectionFile) {
			process.exit(1);
		}

		let redisConnectionFile = getRedisConnectionFile();
		if (!redisConnectionFile) {
			process.exit(1);
		}

		let googleOAuthClientIDFile = getGoogleOAuthClientIDFile();
		if (!googleOAuthClientIDFile) {
			process.exit(1);
		}

		CouchDB.init(couchDBConnectionFile, [], error => {
			if (error) {
				Logger.error(`Unable to initialize CouchDB connection: ${error.message}`, false);
				process.exit(1);
			}
			else {
				HTTPServer.start(httpPort, httpsConfiguration, redisConnectionFile, { google: googleOAuthClientIDFile });
			}
		});
	}
	else {
		HTTPServer.start(httpPort, httpsConfiguration);
	}
})();

function printUsage() {
	Logger.log("Usage: node Glencoe.js --license PATH_TO_LICENSE [--http [PORT_NO]] [--cert PATH_TO_CERT --key PATH_TO_KEY] [--couch PATH_TO_COUCHDB_JSON --redis PATH_TO_REDIS_JSON --google PATH_TO_GOOGLE_OAUTH2_JSON]\n", false);
	Logger.log("   --help     Prints this usage information.", false);
	Logger.log("", false);
	Logger.log("   --license  Path to license file.", false);
	Logger.log(`   --http     Starts a single-process HTTP server if set. The port number may be given (Default: ${HTTPServer.DEFAULT_HTTP_PORT}).`, false);
	Logger.log(`              Otherwise starts a multi-process HTTPS server on port ${HTTPServer.DEFAULT_HTTPS_PORT} and a redirecting HTTP server on port ${HTTPServer.DEFAULT_HTTP_PORT}.`, false);
	Logger.log("   --cert     Path to SSL public certificate file for HTTPS in PEM format. Mandatory if --http is not set.", false);
	Logger.log("   --key      Path to SSL private key file for HTTPS in PEM format. Mandatory if --http is not set.", false);
	Logger.log("", false);
	Logger.log("   --couch    Path to CouchDB connection file in JSON format. Mandatory attributes: protocol, host, port, username, password.", false);
	Logger.log("   --redis    Path to Redis connection file in JSON format. Mandatory attributes: host, port.", false);
	Logger.log("   --google   Path to Google OAuth 2.0 client ID file in JSON format. Mandatory attributes: clientID, clientSecret, callbackURL.", false);
}

function checkLicense() {
	try {
		if (!License.check(getFile("license"))) {
			Logger.error(License.ERROR_MESSAGE);
		}
	}
	catch (error) {
		License.invalidate();
		Logger.error(`Unable to read license file: ${error.message}`);
	}
}

function getHTTPPort() {
	return args.http && Number.isInteger(args.http) ? args.http : HTTPServer.DEFAULT_HTTP_PORT;
}

function getHTTPSConfiguration() {
	let configuration = null;

	if (!args.http) {
		try {
			let credentials = new HTTPSServerCredentials(getSSLPublicCertificate(), getSSLPrivateKey());
			configuration = new HTTPSServerConfiguration(getHTTPSPort(), credentials);
		}
		catch (error) {
			Logger.error(`Unable to read HTTPS configuration: ${error.message}`, false);
			configuration = null;
		}
	}

	return configuration;
}

function getHTTPSPort() {
	return HTTPServer.DEFAULT_HTTPS_PORT;
}

function getLicense() {
	let license = null;

	try {
		license = getFile("license");
	}
	catch (error) {
		Logger.error(`Unable to read license file: ${error.message}`, false);
		license = null;
	}

	return license;
}

function getSSLPublicCertificate() {
	return getFile("cert");
}

function getSSLPrivateKey() {
	return getFile("key");
}

function getFile(argument) {
	let file = null;

	let filePath = args[argument];
	if (!filePath) {
		throw new Error(`Argument --${argument} is mandatory.`);
	}
	else if (!fs.existsSync(filePath)) {
		throw new Error(`File '${filePath}' does not exist.`);
	}
	else {
		file = fs.readFileSync(filePath).toString();
	}

	return file;
}

function getCouchDBConnectionFile() {
	return getConfigurationFile("couch", {
		protocol: "string",
		host: "string",
		port: "number",
		username: "string",
		password: "string"
	});
}

function getRedisConnectionFile() {
	return getConfigurationFile("redis", {
		host: "string",
		port: "number"
	});
}

function getGoogleOAuthClientIDFile() {
	return getConfigurationFile("google", {
		clientID: "string",
		clientSecret: "string",
		callbackURL: "string"
	});
}

function getConfigurationFile(argument, mandatoryAttributes) {
	let configurationFile = null;

	try {
		let filePath = args[argument];
		if (!filePath) {
			throw new Error(`Argument --${argument} is mandatory.`);
		}
		else if (!fs.existsSync(filePath)) {
			throw new Error(`File '${filePath}' does not exist.`);
		}
		else {
			configurationFile = JSON.parse(fs.readFileSync(filePath).toString());

			for (let attribute in mandatoryAttributes) {
				if (!configurationFile[attribute]) {
					throw new Error(`Attribute '${attribute}' is mandatory.`);
				}

				let expectedType = mandatoryAttributes[attribute];
				if (typeof configurationFile[attribute] !== expectedType) {
					throw new TypeError(`Attribute '${attribute}' must be of type '${expectedType}'.`);
				}
			}
		}
	}
	catch (error) {
		Logger.error(`Unable to read file '${argument}': ${error.message}`, false);
		configurationFile = null;
	}

	return configurationFile;
}
