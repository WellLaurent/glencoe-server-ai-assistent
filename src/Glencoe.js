const parseArgs = require("minimist");
const fs = require("fs");
const express = require("express");
const http = require("http");
const https = require("https");
const bodyParser = require("body-parser");
const os = require('os');

const HTTPHandler = require("./http/HTTPHandler");

const WEBAPP_DIRECTORY = "/webapp";
const WEBPAGE_DIRECTORY = "/webpage";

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

// print cpu info
console.log("%s   Number of CPU cores: %d", new Date().toUTCString(), os.cpus().length);

// setup express server
let app = express();

// serve glencoe-webapp and webpage as static files
app.use("/webapp", express.static(__dirname + WEBAPP_DIRECTORY));
app.use(express.static(__dirname + WEBPAGE_DIRECTORY));

// parse JSON in request body
app.use(bodyParser.json());

app.get("/list", HTTPHandler.sendList);
app.post("/check", HTTPHandler.check);

// start HTTP server
let redirectToHTTPS = function (request, response) {
	response.writeHead(301, { Location: `https://${request.headers.host}${request.url}` });
	response.end();
};

let httpPort = args.debug && typeof args.debug === "number" ? args.debug : DEFAULT_HTTP_PORT;

let httpServer = http.createServer(args.debug ? app : redirectToHTTPS);
httpServer.listen(httpPort, () => { console.log("%s   HTTP server listens on port %d.", new Date().toUTCString(), httpPort); });

// start HTTPS server
if (!args.debug) {
	let server = https.createServer(credentials, app);
	server.listen(DEFAULT_HTTPS_PORT, () => { console.log("%s   HTTPS server listens on port %d.", new Date().toUTCString(), DEFAULT_HTTPS_PORT); });
}
