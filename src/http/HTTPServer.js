const cluster = require("cluster");
const os = require("os");
const path = require("path");
const http = require("http");
const https = require("https");
const express = require("express");
const bodyParser = require("body-parser");

const HTTPHandler = require("./HTTPHandler");
const Logger = require("../Logger");

const WEBAPP_DIRECTORY = "/webapp";
const WEBPAGE_DIRECTORY = "/webpage";

exports.DEFAULT_HTTP_PORT = 80;
exports.DEFAULT_HTTPS_PORT = 443;

exports.start = function (httpPort, httpsConfiguration = null) {
	if (cluster.isMaster && httpsConfiguration) {
		Logger.log(`${getProcessType()} process is running.`);

		// fork as much parallel worker processes as number of CPU cores
		let numberOfCPUCores = os.cpus().length;
		Logger.log(`Number of CPU cores: ${numberOfCPUCores}`);

		forkWorkerProcesses(numberOfCPUCores);
	}
	else {
		// setup express server
		let app = createApp();

		startHTTPServer(app, httpPort, httpsConfiguration);

		if (httpsConfiguration) {
			startHTTPSServer(app, httpsConfiguration);
		}
	}
};

function forkWorkerProcesses(count) {
	cluster.on("exit", onWorkerProcessExit);

	for (let i = 0; i < count; i++) {
		cluster.fork();
	}
}

function onWorkerProcessExit(worker, code) {
	let message = `${getProcessType()} process exited with code ${code}`;

	if (code === 0) {
		Logger.log(message);
	}
	else {
		Logger.error(message);
	}
}

function getProcessType() {
	return cluster.isMaster ? "Master" : "Worker";
}

function createApp() {
	let app = express();

	// serve webapp and webpage as static files
	app.use("/webapp", express.static(path.join(path.dirname(require.main.filename), WEBAPP_DIRECTORY)));
	app.use("/", express.static(path.join(path.dirname(require.main.filename), WEBPAGE_DIRECTORY)));

	// parse request bodies as JSON
	app.use(bodyParser.json());

	// register handlers
	app.get("/list", HTTPHandler.getList);
	app.post("/check", HTTPHandler.executeCheck);

	return app;
}

function startHTTPServer(app, httpPort, redirectToHTTPS) {
	let redirection = function (request, response) {
		response.writeHead(301, { Location: `https://${request.headers.host}${request.url}` });
		response.end();
	};

	let httpServer = http.createServer(redirectToHTTPS ? redirection : app);
	httpServer.listen(httpPort, () => { Logger.log(`${getProcessType()} process is listening for HTTP requests on port ${httpPort}.`); });
}

function startHTTPSServer(app, configuration) {
	let httpsPort = configuration.getPort();

	let serverOptions = {
		cert: configuration.getPublicKey(),
		key: configuration.getPrivateKey()
	};

	let httpsServer = https.createServer(serverOptions, app);
	httpsServer.listen(httpsPort, () => { Logger.log(`${getProcessType()} process is listening for HTTPS requests on port ${httpsPort}.`); });
}
