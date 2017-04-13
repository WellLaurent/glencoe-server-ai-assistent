const cluster = require("cluster");
const os = require("os");
const http = require("http");
const https = require("https");
const express = require("express");
const bodyParser = require("body-parser");

const HTTPHandler = require("./HTTPHandler");
const Logger = require("../Logger");

const WEBAPP_DIRECTORY = "/webapp";
const WEBPAGE_DIRECTORY = "/webpage";

exports.start = function (httpPort, httpsPort = null, credentials = null) {
	if (cluster.isMaster) {
		Logger.log("Master process is running.");

		// determine number of CPU cores
		let numberOfCPUCores = os.cpus().length;
		Logger.log("Number of CPU cores: %d", numberOfCPUCores);

		// fork parallel workers
		for (let i = 0; i < numberOfCPUCores; i++) {
			cluster.fork();
		}

		cluster.on("exit", (worker, code) => {
			if (code === 0) {
				Logger.log("Worker process exited with code %d.", code);
			}
			else {
				Logger.error("Worker process exited with code %d.", code);
			}
		});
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
		httpServer.listen(httpPort, () => { Logger.log("Worker process is listening for HTTP requests on port %d.", httpPort); });

		// start HTTPS server
		if (httpsPort !== null) {
			let httpsServer = https.createServer(credentials, app);
			httpsServer.listen(httpsPort, () => { Logger.log("Worker process is listening for HTTPS requests on port %d.", httpsPort); });
		}
	}
};
