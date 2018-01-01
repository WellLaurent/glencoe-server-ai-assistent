const bodyParser = require("body-parser");
const cluster = require("cluster");
const express = require("express");
const http = require("http");
const https = require("https");
const os = require("os");
const path = require("path");
const passport = require("passport");
const session = require("express-session");

const HTTPSServerConfiguration = require("./HTTPSServerConfiguration");
const AccountRouter = require("./router/authentication/AccountRouter");	// TODO: rename folder
const SolverRouter = require("./router/SolverRouter");
const Logger = require("../Logger");

exports.DEFAULT_HTTP_PORT = 80;
exports.DEFAULT_HTTPS_PORT = 443;

exports.PAYLOAD_MAX_BYTES = 1024 * 1024;

exports.WEBAPP_ROUTE = "/webapp";

exports.start = function (httpPort, httpsConfiguration, oAuthClientIDFiles) {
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
		setupWorker(httpPort, httpsConfiguration, oAuthClientIDFiles);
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

function setupWorker(httpPort, httpsConfiguration, oAuthClientIDFiles) {
	let app = setupExpressApp(oAuthClientIDFiles);

	startHTTPServer(app, httpPort, httpsConfiguration);

	if (httpsConfiguration) {
		startHTTPSServer(app, httpsConfiguration);
	}
}

function setupExpressApp(oAuthClientIDFiles) {
	let app = express();

	setupSessionManagement(app);
	setupRouters(app, oAuthClientIDFiles);
	setupStaticRoutes(app);

	return app;
}

function setupSessionManagement(app) {
	app.use(bodyParser.urlencoded({ extended: false }));
	app.use(session({
		secret: "BmrkDTMKX2MGYl69",
		saveUninitialized: false,
		resave: true
	}));

	app.use(passport.initialize());
	app.use(passport.session());

	passport.serializeUser((user, done) => {
		done(null, user);
	});

	passport.deserializeUser((user, done) => {
		done(null, user);
	});
}

function setupRouters(app, oAuthClientIDFiles) {
	app.use("/account", AccountRouter.create(oAuthClientIDFiles));
	app.use("/solver", SolverRouter.create());
}

function setupStaticRoutes(app) {
	app.use(exports.WEBAPP_ROUTE, express.static(path.join(path.dirname(require.main.filename), "/webapp")));
	app.use("/", express.static(path.join(path.dirname(require.main.filename), "/webpage")));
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
