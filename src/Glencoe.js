const Event = require("glencoe-lib").Event;
const fs = require("fs");
const parseArguments = require("minimist");

const Logger = require("./Logger");
const CouchDB = require("./db/CouchDB");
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

	let couchDBConnectionFile = getCouchDBConnectionFile();
	if (!couchDBConnectionFile) {
		process.exit(1);
	}

	Event.once(CouchDB.INIT_ERROR, error => {
		Logger.error(`Unable to initialize CouchDB connection: ${error.message}`, false);
		process.exit(1);
	});

	Event.once(CouchDB.INIT_SUCCESS, () => {
		HTTPServer.start(httpPort, httpsConfiguration);
	});

	CouchDB.init(couchDBConnectionFile);
})();

function printUsage() {
	Logger.log("Usage: node Glencoe.js --couch PATH_TO_COUCHDB_JSON [--debug [PORT_NO]] [--cert PATH_TO_CERT --key PATH_TO_KEY]\n", false);
	Logger.log("   --couch   Path to CouchDB connection file in JSON format. Mandatory attributes: protocol, host, port, username, password.", false);
	Logger.log(`   --debug   Starts a single-process HTTP server if set. The port number may be given (Default: ${HTTPServer.DEFAULT_HTTP_PORT}).`, false);
	Logger.log(`             Otherwise starts a multi-process HTTPS server on port ${HTTPServer.DEFAULT_HTTPS_PORT} and a redirecting HTTP server on port ${HTTPServer.DEFAULT_HTTP_PORT}.`, false);
	Logger.log("   --cert    Path to SSL public certificate file for HTTPS in PEM format. Mandatory if --debug is not set.", false);
	Logger.log("   --key     Path to SSL private key file for HTTPS in PEM format. Mandatory if --debug is not set.", false);
}

function getCouchDBConnectionFile() {
	let connectionFile = null;

	try {
		if (!args.couch) {
			throw new Error("Option --couch is mandatory.");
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
			throw new Error("Option --cert is mandatory if --debug is not set.");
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
			throw new Error("Option --key is mandatory if --debug is not set.");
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
