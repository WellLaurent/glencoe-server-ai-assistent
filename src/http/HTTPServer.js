const cluster = require("cluster");
const os = require("os");
const path = require("path");
const http = require("http");
const https = require("https");
const express = require("express");
const bodyParser = require("body-parser");

const HTTPHandler = require("./HTTPHandler");
const HTTPSServerConfiguration = require("./HTTPSServerConfiguration");
const Logger = require("../Logger");

const WEBAPP_DIRECTORY = "/webapp";
const WEBPAGE_DIRECTORY = "/webpage";

const PAYLOAD_MAX_BYTES = 1024 * 1024;

exports.DEFAULT_HTTP_PORT = 80;
exports.DEFAULT_HTTPS_PORT = 443;

exports.start = function (httpPort, httpsConfiguration = null) {
	if (!Number.isInteger(httpPort)) {
		throw new TypeError("Argument 'httpPort' must be an integer.");
	}
	if (httpsConfiguration && !(httpsConfiguration instanceof HTTPSServerConfiguration)) {
		throw new TypeError("Argument 'httpsConfiguration' must be of type 'HTTPSServerConfiguration'.");
	}

	let debugMode = httpsConfiguration === null;

	if (!debugMode && cluster.isMaster) {
		Logger.log(`${getProcessType()} process is running.`);

		let numberOfCPUCores = os.cpus().length;
		Logger.log(`Number of CPU cores: ${numberOfCPUCores}`);

		forkWorkers(numberOfCPUCores);
	}
	else {
		setupWorker(httpPort, httpsConfiguration);
	}
};

function forkWorkers(count) {
	cluster.on("exit", onWorkerExit);

	for (let i = 0; i < count; i++) {
		cluster.fork();
	}
}

function onWorkerExit(worker, code) {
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

function setupWorker(httpPort, httpsConfiguration) {
	let app = setupExpressApp();

	startHTTPServer(app, httpPort, httpsConfiguration);

	if (httpsConfiguration) {
		startHTTPSServer(app, httpsConfiguration);
	}
}

function setupExpressApp() {
	let app = express();

	setupRoutesForStaticFiles(app);
	setupRoutesForDynamicHandlers(app);

	return app;
}

function setupRoutesForStaticFiles(app) {
	app.use("/webapp", express.static(path.join(path.dirname(require.main.filename), WEBAPP_DIRECTORY)));
	app.use("/", express.static(path.join(path.dirname(require.main.filename), WEBPAGE_DIRECTORY)));
}

function setupRoutesForDynamicHandlers(app) {
	app.use(bodyParser.json({
		limit: PAYLOAD_MAX_BYTES
	}));

	app.get("/list", HTTPHandler.getList);
	app.post("/check", HTTPHandler.executeCheck);
}

function startHTTPServer(app, httpPort, redirectToHTTPS) {
	let redirectionToHTTPS = (request, response) => {
		response.writeHead(301, { Location: `https://${request.headers.host}${request.url}` });
		response.end();
	};

	let httpServer = http.createServer(redirectToHTTPS ? redirectionToHTTPS : app);
	httpServer.listen(httpPort, () => {
		Logger.log(`${getProcessType()} process is listening for HTTP requests on port ${httpPort}.`);
	}).on("error", error => {
		Logger.error(`Unable to start HTTP server on port ${httpPort}: ${error.message}`, false);
	});
}

function startHTTPSServer(app, configuration) {
	let httpsPort = configuration.getPort();

	let serverOptions = {
		cert: configuration.getCredentials().getPublicCertificate(),
		key: configuration.getCredentials().getPrivateKey()
	};

	let httpsServer = https.createServer(serverOptions, app);
	httpsServer.listen(httpsPort, () => {
		Logger.log(`${getProcessType()} process is listening for HTTPS requests on port ${httpsPort}.`);
	}).on("error", error => {
		Logger.error(`Unable to start HTTPS server on port ${httpsPort}: ${error.message}`, false);
	});
}
