const express = require("express");
const bodyParser = require("body-parser");

const HTTPHandler = require("./http/HTTPHandler");

const PORT = 8080;
const WEBAPP_ROUTE = "/webapp";

let server = express();

server.use((req, res, next) => {
	res.header("Access-Control-Allow-Origin", "*");	// TODO: restrict to domain
	res.header("Access-Control-Allow-Headers", "Content-Type");
	next();
});

// service static files
server.use(express.static(__dirname + WEBAPP_ROUTE));

// parse JSON in request body
server.use(bodyParser.json());

server.get("/list", HTTPHandler.sendList);
server.post("/check", HTTPHandler.check);

server.listen(PORT, () => { console.log("HTTP server is listening on port %d.", PORT); });
