const parseArgs = require("minimist");
const fs = require("fs");
const express = require("express");
const http = require("http");
const https = require("https");
const bodyParser = require("body-parser");

const HTTPHandler = require("./http/HTTPHandler");

const WEBAPP_DIRECTORY = "/webapp";

const DEFAULT_HTTP_PORT = 80;
const DEFAULT_HTTPS_PORT = 443;

// parse arguments
let args = parseArgs(process.argv.slice(2));

let port = args.port || (args.secure ? DEFAULT_HTTPS_PORT : DEFAULT_HTTP_PORT);

// print usage
if (args.help) {
	console.log('Usage: node Glencoe.js [--port 443] [--secure --cert "/etc/cert.pem" --key "/etc/key.pem"]');
	console.log("   --port     Port number the server listens for requests on. Default: %d (HTTP) or %d (HTTPS)", DEFAULT_HTTP_PORT, DEFAULT_HTTPS_PORT);
	console.log("   --secure   Start an HTTPS server instead of an HTTP server.");
	console.log("   --cert     Path to public certificate file in PEM format. Mandatory if --secure is set.");
	console.log("   --key      Path to private key file in PEM format. Mandatory if --secure is set.");
	process.exit();
}

// check certificate and private key file for HTTPS
let credentials = {};
if (args.secure) {
	if (!args.cert) {
		console.error("Setting argument --cert is mandatory if --secure is set.");
		process.exit(1);
	}
	else if (!fs.existsSync(args.cert)) {
		console.error("Public certificate file does not exist.");
		process.exit(1);
	}
	else {
		credentials.cert = fs.readFileSync(args.cert);
	}
	if (!args.key) {
		console.error("Setting argument --key is mandatory if --secure is set.");
		process.exit(1);
	}
	else if (!fs.existsSync(args.key)) {
		console.error("Private key file does not exist.");
		process.exit(1);
	}
	else {
		credentials.key = fs.readFileSync(args.key);
	}
}

// setup express server
let app = express();

// serve glencoe-webapp as static files
app.use(express.static(__dirname + WEBAPP_DIRECTORY));

// parse JSON in request body
app.use(bodyParser.json());

app.get("/list", HTTPHandler.sendList);
app.post("/check", HTTPHandler.check);

// start HTTP(S) server
let server = args.secure ? https.createServer(credentials, app) : http.createServer(app);
server.listen(port, () => { console.log("Glencoe %s server listens on port %d.", args.secure ? "HTTPS" : "HTTP", port); });
