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
const AuthenticationRouter = require("./authentication/AuthenticationRouter");
const User = require("./authentication/User");
const SolverRouter = require("./router/SolverRouter");
const Logger = require("../Logger");

exports.DEFAULT_HTTP_PORT = 80;
exports.DEFAULT_HTTPS_PORT = 443;

exports.PAYLOAD_MAX_BYTES = 1024 * 1024;

exports.WEBAPP_ROUTE = "/webapp";

let debugMode = null;

exports.isDebugMode = function () {
	return debugMode;
};

exports.start = function (httpPort, httpsConfiguration = null) {
	if (!Number.isInteger(httpPort)) {
		throw new TypeError("Argument 'httpPort' must be an integer.");
	}
	if (httpsConfiguration && !(httpsConfiguration instanceof HTTPSServerConfiguration)) {
		throw new TypeError("Argument 'httpsConfiguration' must be of type 'HTTPSServerConfiguration'.");
	}

	debugMode = httpsConfiguration === null;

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

	setupAuthentication(app);
	setupDynamicRoutes(app);
	setupStaticRoutes(app);

	return app;
}

function setupAuthentication(app) {
	setupSessionManagement(app);

	app.use("/auth", AuthenticationRouter);
}

function setupSessionManagement(app) {
	app.use(bodyParser.urlencoded({ extended: false }));
	app.use(session({
		secret: "5503konz",
		resave: true,	// TODO: probably change if redis is used?
		saveUninitialized: false
	}));
	app.use(passport.initialize());
	app.use(passport.session());

	passport.serializeUser((user, done) => {
		done(null, user.id);	// store user id only in session
	});

	passport.deserializeUser((id, done) => {
		// restore user object to request.user
		let user = User.findById(id);
		if (user) {
			done(null, user);
		}
		else {
			let error = new Error("Unable to deserialize user");
			Logger.error(error.message);
			done(error, null);
		}
	});
}

function setupDynamicRoutes(app) {
	app.use("/solver", SolverRouter);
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
