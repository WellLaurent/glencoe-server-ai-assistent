const parseArgs = require("minimist");
const express = require("express");
const bodyParser = require("body-parser");

const HTTPHandler = require("./http/HTTPHandler");

const WEBAPP_ROUTE = "/webapp";

// usage: node Glencoe.js [--host "http://glencoe.hochschule-trier.de"] [--port 80]

// parse arguments
let args = parseArgs(process.argv.slice(2));
let host = args.host || "*";
let port = args.port || "8080";

let server = express();

server.use((req, res, next) => {
	res.header("Access-Control-Allow-Origin", host);
	res.header("Access-Control-Allow-Headers", "Content-Type");
	next();
});

// service static files
server.use(express.static(__dirname + WEBAPP_ROUTE));

// parse JSON in request body
server.use(bodyParser.json());

server.get("/list", HTTPHandler.sendList);
server.post("/check", HTTPHandler.check);

server.listen(port, () => { console.log("HTTP server is listening on port %d.", port); });
