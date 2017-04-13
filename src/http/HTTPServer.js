const cluster = require("cluster");
const http = require("http");
const https = require("https");
const express = require("express");
const bodyParser = require("body-parser");

const HTTPHandler = require("./HTTPHandler");

const WEBAPP_DIRECTORY = "/webapp";
const WEBPAGE_DIRECTORY = "/webpage";

exports.start = function (numberOfForks, httpPort, httpsPort) {
	if (cluster.isMaster) {
		console.log(`Master ${process.pid} is running.`);

		// fork parallel workers
		for (let i = 0; i < numberOfForks; i++) {
			cluster.fork();
		}

		cluster.on("exit", (worker, code, signal) => { console.log(`Worker ${worker.process.pid} died.`); });
	}
	else {
		console.log(`Worker ${process.pid} started.`);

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

		let httpServer = http.createServer(args.debug ? app : redirectToHTTPS);
		httpServer.listen(httpPort, () => { console.log("%s   HTTP server listens on port %d.", new Date().toUTCString(), httpPort); });

		// start HTTPS server
		if (!args.debug) {
			let server = https.createServer(credentials, app);
			server.listen(httpsPort, () => { console.log("%s   HTTPS server listens on port %d.", new Date().toUTCString(), httpsPort); });
		}
	}
};
