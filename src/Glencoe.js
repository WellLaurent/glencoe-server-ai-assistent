const fs = require("fs");
const parseArguments = require("minimist");

const Logger = require("./Logger");
const CouchDB = require("./db/CouchDB");
const HTTPServer = require("./http/HTTPServer");
const HTTPSServerConfiguration = require("./http/HTTPSServerConfiguration");
const HTTPSServerCredentials = require("./http/HTTPSServerCredentials");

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

	if (args.couch || args.google) {
		let couchDBConnectionFile = getCouchDBConnectionFile();
		if (!couchDBConnectionFile) {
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
				HTTPServer.start(httpPort, httpsConfiguration, { google: googleOAuthClientIDFile });
			}
		});
	}
	else {
		HTTPServer.start(httpPort, httpsConfiguration);
	}
})();

function printUsage() {
	Logger.log("Usage: node Glencoe.js [--http [PORT_NO]] [--public PATH_TO_PUBLIC_KEY --private PATH_TO_PRIVATE_KEY] [--couch PATH_TO_COUCHDB_JSON --google PATH_TO_GOOGLE_OAUTH2_JSON]\n", false);
	Logger.log("   --help      Prints this usage information.", false);
	Logger.log(`   --http      Starts a single-process HTTP server if set. The port number may be given (Default: ${HTTPServer.DEFAULT_HTTP_PORT}).`, false);
	Logger.log(`               Otherwise starts a multi-process HTTPS server on port ${HTTPServer.DEFAULT_HTTPS_PORT} and a redirecting HTTP server on port ${HTTPServer.DEFAULT_HTTP_PORT}.`, false);
	Logger.log("   --public    Path to SSL public key file for HTTPS in PEM format. Mandatory if --http is not set.", false);
	Logger.log("   --private   Path to SSL private key file for HTTPS in PEM format. Mandatory if --http is not set.", false);
	Logger.log("   --couch     Path to CouchDB connection file in JSON format. Mandatory attributes: protocol, host, port, username, password.", false);
	Logger.log("   --google    Path to Google OAuth 2.0 client ID file in JSON format. Mandatory attributes: clientID, clientSecret, callbackURL.", false);
}

function getHTTPPort() {
	return args.debug && Number.isInteger(args.debug) ? args.debug : HTTPServer.DEFAULT_HTTP_PORT;
}

function getHTTPSConfiguration() {
	let configuration = null;

	if (!args.debug) {
		try {
			let credentials = new HTTPSServerCredentials(getSSLPublicKey(), getSSLPrivateKey());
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

function getSSLPublicKey() {
	return getSSLFile("public");
}

function getSSLPrivateKey() {
	return getSSLFile("private");
}

function getSSLFile(argument) {
	let sslFile = "";

	if (!args.debug) {
		let filePath = args[argument];
		if (!filePath) {
			throw new Error(`Argument --${argument} is mandatory if --http is not set.`);
		}
		else if (!fs.existsSync(filePath)) {
			throw new Error(`File '${filePath}' does not exist.`);
		}
		else {
			sslFile = fs.readFileSync(filePath).toString();
		}
	}

	return sslFile;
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
		return null;
	}

	return configurationFile;
}
