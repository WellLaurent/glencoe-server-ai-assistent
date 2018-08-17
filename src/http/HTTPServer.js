const bodyParser = require("body-parser");
const cluster = require("cluster");
const compression = require("compression");
const express = require("express");
const http = require("http");
const https = require("https");
const os = require("os");
const passport = require("passport");
const path = require("path");
const session = require("express-session");
const sessionStore = require("sessionstore");

const HTTPSServerConfiguration = require("./HTTPSServerConfiguration");
const MarkdownRouter = require("./router/MarkdownRouter");
const SolverRouter = require("./router/SolverRouter");
const AccountRouter = require("./router/account/AccountRouter");
const Logger = require("../Logger");

exports.DEFAULT_HTTP_PORT = 80;
exports.DEFAULT_HTTPS_PORT = 443;

exports.PAYLOAD_MAX_BYTES = 1024 * 1024;

exports.WEBAPP_ROUTE = "/webapp";

exports.start = function (httpPort, httpsConfiguration, couchDBConfiguration = null, oAuthConfiguration = null) {
	if (!Number.isInteger(httpPort)) {
		throw new TypeError("Argument 'httpPort' must be an integer.");
	}
	if (httpsConfiguration && !(httpsConfiguration instanceof HTTPSServerConfiguration)) {
		throw new TypeError("Argument 'httpsConfiguration' must be of type 'HTTPSServerConfiguration'.");
	}

	let httpMode = false; //httpsConfiguration === null;	// TODO

	if (!httpMode && cluster.isMaster) {
		Logger.log(`${getProcessType()} process is running.`);

		let numberOfCPUCores = os.cpus().length;
		Logger.log(`Number of CPU cores: ${numberOfCPUCores}`);

		forkWorkers(numberOfCPUCores);
	}
	else {
		setupWorker(httpPort, httpsConfiguration, couchDBConfiguration, oAuthConfiguration);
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

function setupWorker(httpPort, httpsConfiguration, couchDBConfiguration = null, oAuthConfiguration = null) {
	let app = setupExpressApp(couchDBConfiguration, oAuthConfiguration);

	startHTTPServer(app, httpPort, httpsConfiguration);

	if (httpsConfiguration) {
		startHTTPSServer(app, httpsConfiguration);
	}
}

function setupExpressApp(couchDBConfiguration = null, oAuthConfiguration = null) {
	let app = express();

	app.use(compression());

	if (couchDBConfiguration && oAuthConfiguration) {
		setupSessionManagement(app, couchDBConfiguration);
		app.use("/account", AccountRouter.create(oAuthConfiguration));
	}

	app.use("/solver", SolverRouter.create());
	app.use(`${exports.WEBAPP_ROUTE}/md`, MarkdownRouter.create());
	app.use(exports.WEBAPP_ROUTE, express.static(path.join(path.dirname(require.main.filename), "webapp")));
	app.use("/", express.static(path.join(path.dirname(require.main.filename), "webpage")));

	return app;
}

function setupSessionManagement(app, couchDBConfiguration) {
	app.use(bodyParser.urlencoded({ extended: false }));
	app.use(session({
		secret: "BmrkDTMKX2MGYl69",
		saveUninitialized: false,
		resave: false,
		store: sessionStore.createSessionStore({
			type: "couchdb",
			host: `${couchDBConfiguration.protocol}://${couchDBConfiguration.host}`,
			port: couchDBConfiguration.port,
			dbName: "glencoe-sessions",
			options: {
				auth: {
					username: couchDBConfiguration.username,
					password: couchDBConfiguration.password
				}
			}
		}, error => {
			if (error) {
				Logger.log(error.reason);
			}
		})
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
	let httpsPort = configuration.port;

	let serverOptions = {
		cert: configuration.credentials.publicCertificate,
		key: configuration.credentials.privateKey
	};

	let httpsServer = https.createServer(serverOptions, app);
	httpsServer.listen(httpsPort, () => {
		Logger.log(`${getProcessType()} process is listening for HTTPS requests on port ${httpsPort}.`);
	}).on("error", error => {
		Logger.error(`Unable to start HTTPS server on port ${httpsPort}: ${error.message}`, false);
	});
}
