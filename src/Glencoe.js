const parseArgs = require("minimist");
const fs = require("fs");
const express = require("express");
const http = require("http");
const https = require("https");
const bodyParser = require("body-parser");

const HTTPHandler = require("./http/HTTPHandler");

const WEBAPP_DIRECTORY = "/webapp";

const DEFAULT_HOST = "*";
const DEFAULT_PORT = 80;

// parse arguments
let args = parseArgs(process.argv.slice(2));

let host = args.host || DEFAULT_HOST;
let port = args.port || DEFAULT_PORT;

// print usage
if (args.help) {
	console.log('Usage: node Glencoe.js [--host "https://glencoe.hochschule-trier.de" | "*"] [--port 443] [--secure --cert "/etc/cert.pem" --key "/etc/key.pem"]');
	console.log("   --host     Host name including URI scheme prefix the server shall accept requests from. Default: %s", DEFAULT_HOST);
	console.log("   --port     Port number the server listens for requests on. Default: %d", DEFAULT_PORT);
	console.log("   --secure   Start an HTTPS server instead of an HTTP server.");
	console.log("   --cert     Path to public certificate file in PEM format. Mandatory if --secure is set.");
	console.log("   --key      Path to private key file in PEM format. Mandatory if --secure is set.");
	process.exit();
}

// check certificate and private key file for HTTPS
let credentials = {};
if (args.secure) {
	if (!args.cert) {
		console.log("Setting argument --cert is mandatory if --secure is set.");
		process.exit();
	}
	else if (!fs.existsSync(args.cert)) {
		console.log("Public certificate file does not exist.");
		process.exit();
	}
	else {
		credentials.cert = fs.readFileSync(args.cert);
	}
	if (!args.key) {
		console.log("Setting argument --key is mandatory if --secure is set.");
		process.exit();
	}
	else if (!fs.existsSync(args.key)) {
		console.log("Private key file does not exist.");
		process.exit();
	}
	else {
		credentials.key = fs.readFileSync(args.key);
	}
}

// setup express server
let app = express();

// CORS setup
app.use((req, res, next) => {
	res.header("Access-Control-Allow-Origin", host);
	res.header("Access-Control-Allow-Headers", "Content-Type");
	next();
});

// serve glencoe-webapp as static files
app.use(express.static(__dirname + WEBAPP_DIRECTORY));

// parse JSON in request body
app.use(bodyParser.json());

app.get("/list", HTTPHandler.sendList);
app.post("/check", HTTPHandler.check);

// start HTTP(S) server
let server = args.secure ? https.createServer(credentials, app) : http.createServer(app);
server.listen(port, () => { console.log("Glencoe %s server listens on port %d and accepts requests from '%s'.", args.secure ? "HTTPS" : "HTTP", port, host); });
