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
	Logger.log("Usage: node Glencoe.js [--debug [PORT_NO]] [--cert PATH_TO_CERT --key PATH_TO_KEY] [--couch PATH_TO_COUCHDB_JSON --google PATH_TO_GOOGLE_OAUTH2_JSON]\n", false);
	Logger.log("   --help     Prints this usage information.", false);
	Logger.log(`   --debug    Starts a single-process HTTP server if set. The port number may be given (Default: ${HTTPServer.DEFAULT_HTTP_PORT}).`, false);
	Logger.log(`              Otherwise starts a multi-process HTTPS server on port ${HTTPServer.DEFAULT_HTTPS_PORT} and a redirecting HTTP server on port ${HTTPServer.DEFAULT_HTTP_PORT}.`, false);
	Logger.log("   --cert     Path to SSL public certificate file for HTTPS in PEM format. Mandatory if --debug is not set.", false);
	Logger.log("   --key      Path to SSL private key file for HTTPS in PEM format. Mandatory if --debug is not set.", false);
	Logger.log("   --couch    Path to CouchDB connection file in JSON format. Mandatory attributes: protocol, host, port, username, password.", false);
	Logger.log("   --google   Path to Google OAuth 2.0 client ID file in JSON format. Mandatory attributes: clientID, clientSecret, callbackURL.", false);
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
			configuration = null;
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
			throw new Error("Argument --cert is mandatory if --debug is not set.");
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
			throw new Error("Argument --key is mandatory if --debug is not set.");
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

function getCouchDBConnectionFile() {
	let connectionFile = null;

	try {
		if (!args.couch) {
			throw new Error("Argument --couch is mandatory.");
		}
		else if (!fs.existsSync(args.couch)) {
			throw new Error(`'${args.couch}' does not exist.`);
		}
		else {
			connectionFile = JSON.parse(fs.readFileSync(args.couch).toString());

			if (!connectionFile.protocol) {
				throw new Error("Attribute 'protocol' is mandatory.");
			}
			if (!connectionFile.host) {
				throw new Error("Attribute 'host' is mandatory.");
			}
			if (!connectionFile.port) {
				throw new Error("Attribute 'port' is mandatory.");
			}
			if (!connectionFile.username) {
				throw new Error("Attribute 'username' is mandatory.");
			}
			if (!connectionFile.password) {
				throw new Error("Attribute 'password' is mandatory.");
			}

			if (typeof connectionFile.protocol !== "string") {
				throw new TypeError("Attribute 'protocol' must be of type 'string'.");
			}
			if (typeof connectionFile.host !== "string") {
				throw new TypeError("Attribute 'host' must be of type 'string'.");
			}
			if (!Number.isInteger(connectionFile.port)) {
				throw new TypeError("Attribute 'port' must be an integer.");
			}
			if (typeof connectionFile.username !== "string") {
				throw new TypeError("Attribute 'username' must be of type 'string'.");
			}
			if (typeof connectionFile.password !== "string") {
				throw new TypeError("Attribute 'password' must be of type 'string'.");
			}
		}
	}
	catch (error) {
		Logger.error(`Unable to read CouchDB connection file: ${error.message}`, false);
		return null;
	}

	return connectionFile;
}

function getGoogleOAuthClientIDFile() {
	let clientIDFile = null;

	try {
		if (!args.google) {
			throw new Error("Argument --google is mandatory.");
		}
		else if (!fs.existsSync(args.google)) {
			throw new Error(`'${args.google}' does not exist.`);
		}
		else {
			clientIDFile = JSON.parse(fs.readFileSync(args.google).toString());

			if (!clientIDFile.clientID) {
				throw new Error("Attribute 'clientID' is mandatory.");
			}
			if (!clientIDFile.clientSecret) {
				throw new Error("Attribute 'clientSecret' is mandatory.");
			}
			if (!clientIDFile.callbackURL) {
				throw new Error("Attribute 'callbackURL' is mandatory.");
			}

			if (typeof clientIDFile.clientID !== "string") {
				throw new TypeError("Attribute 'clientID' must be of type 'string'.");
			}
			if (typeof clientIDFile.clientSecret !== "string") {
				throw new TypeError("Attribute 'clientSecret' must be of type 'string'.");
			}
			if (typeof clientIDFile.callbackURL !== "string") {
				throw new TypeError("Attribute 'callbackURL' must be of type 'string'.");
			}
		}
	}
	catch (error) {
		Logger.error(`Unable to read Google OAuth 2.0 client ID file: ${error.message}`, false);
		return null;
	}

	return clientIDFile;
}
