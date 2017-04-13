const cluster = require("cluster");
const os = require("os");
const http = require("http");
const https = require("https");
const express = require("express");
const bodyParser = require("body-parser");

const HTTPHandler = require("./HTTPHandler");

const WEBAPP_DIRECTORY = "/webapp";
const WEBPAGE_DIRECTORY = "/webpage";

exports.start = function (httpPort, httpsPort = null, credentials = null) {
	if (cluster.isMaster) {
		console.log("%s   Master process %s is running.", new Date().toUTCString(), process.pid);

		// determine number of CPU cores
		let numberOfCPUCores = os.cpus().length;
		console.log("%s   Number of CPU cores: %d", new Date().toUTCString(), numberOfCPUCores);

		// fork parallel workers
		for (let i = 0; i < numberOfCPUCores; i++) {
			cluster.fork();
		}

		cluster.on("exit", (worker, code) => { console.log("%s   Worker process %s exited with code %d.", new Date().toUTCString(), worker.process.pid, code); });
	}
	else {
		// setup express server
		let app = express();

		// serve webapp and webpage as static files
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

		let httpServer = http.createServer(httpsPort === null ? app : redirectToHTTPS);
		httpServer.listen(httpPort, () => { console.log("%s   Worker process %s is listening for HTTP requests on port %d.", new Date().toUTCString(), process.pid, httpPort); });

		// start HTTPS server
		if (httpsPort !== null) {
			let httpsServer = https.createServer(credentials, app);
			httpsServer.listen(httpsPort, () => { console.log("%s   Worker process %s is listening for HTTPS requests on port %d.", new Date().toUTCString(), process.pid, httpsPort); });
		}
	}
};
