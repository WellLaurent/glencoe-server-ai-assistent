const parseArgs = require("minimist");
const express = require("express");
const bodyParser = require("body-parser");

const HTTPHandler = require("./http/HTTPHandler");

const DEFAULT_ALLOW_ORIGIN = "*";
const DEFAULT_PORT = "80";
const WEBAPP_ROUTE = "/webapp";

// parse arguments
let args = parseArgs(process.argv.slice(2));

// print usage
if (args.help) {
	console.log('Usage: node Glencoe.js [--host "http://www.yourdomain.eu" | "*"] [--port 80]');
	console.log("   Default host: %s", DEFAULT_ALLOW_ORIGIN);
	console.log("   Default port: %s", DEFAULT_PORT);
	process.exit();
}

let host = args.host || DEFAULT_ALLOW_ORIGIN;
let port = args.port || DEFAULT_PORT;

// setup HTTP server
let server = express();

server.use((req, res, next) => {
	res.header("Access-Control-Allow-Origin", host);
	res.header("Access-Control-Allow-Headers", "Content-Type");
	next();
});

// serve glencoe-webapp as static files
server.use(express.static(__dirname + WEBAPP_ROUTE));

// parse JSON in request body
server.use(bodyParser.json());

server.get("/list", HTTPHandler.sendList);
server.post("/check", HTTPHandler.check);

server.listen(port, () => { console.log("HTTP server listens on port %d and allows requests from '%s'.", port, host); });
