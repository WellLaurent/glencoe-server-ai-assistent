const parseArgs = require("minimist");
const fs = require("fs");
const os = require("os");

const HTTPServer = require("./http/HTTPServer");

const DEFAULT_HTTP_PORT = 80;
const DEFAULT_HTTPS_PORT = 443;

// parse arguments
let args = parseArgs(process.argv.slice(2));

// print usage
if (args.help) {
	console.log("Usage: node Glencoe.js [--debug [PORT_NO]] [--cert PATH_TO_CERT --key PATH_TO_KEY]");
	console.log();
	console.log("   --debug   Starts a HTTP-only server if set. The port number may be given (Default: %d).", DEFAULT_HTTP_PORT);
	console.log("             Otherwise starts a HTTPS server on port %d and a redirecting HTTP server on port %d.", DEFAULT_HTTPS_PORT, DEFAULT_HTTP_PORT);
	console.log("   --cert    Path to SSL public certificate file for HTTPS in PEM format. Mandatory if --debug is not set.");
	console.log("   --key     Path to SSL private key file for HTTPS in PEM format. Mandatory if --debug is not set.");
	process.exit();
}

// print CPU info
let numberOfCPUCores = os.cpus().length;
console.log("%s   Number of CPU cores: %d", new Date().toUTCString(), numberOfCPUCores);

// determine HTTP port
let httpPort = args.debug && typeof args.debug === "number" ? args.debug : DEFAULT_HTTP_PORT;

// check certificate and private key file for HTTPS
let credentials = {};
if (!args.debug) {
	if (!args.cert) {
		console.error("Setting --cert is mandatory if --debug is not set.");
		process.exit(1);
	}
	else if (!fs.existsSync(args.cert)) {
		console.error("%s does not exist.", args.cert);
		process.exit(1);
	}
	else {
		credentials.cert = fs.readFileSync(args.cert);
	}
	if (!args.key) {
		console.error("Setting --key is mandatory if --debug is not set.");
		process.exit(1);
	}
	else if (!fs.existsSync(args.key)) {
		console.error("%s does not exist.", args.key);
		process.exit(1);
	}
	else {
		credentials.key = fs.readFileSync(args.key);
	}
}

// start HTTP server
HTTPServer.start(numberOfCPUCores, httpPort, args.debug ? null : DEFAULT_HTTPS_PORT, args.debug ? null : credentials);
