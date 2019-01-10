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
const RedisStore = require("connect-redis")(session);

const HTTPSServerConfiguration = require("./HTTPSServerConfiguration");
const MarkdownRouter = require("./router/MarkdownRouter");
const SolverRouter = require("./router/SolverRouter");
const AccountRouter = require("./router/account/AccountRouter");
const Logger = require("../Logger");

exports.DEFAULT_HTTP_PORT = 80;
exports.DEFAULT_HTTPS_PORT = 443;

exports.PAYLOAD_MAX_BYTES = 1024 * 1024;

exports.WEBAPP_ROUTE = "/webapp";

exports.start = function (httpPort, httpsConfiguration = null, redisConfiguration = null, oAuthConfiguration = null) {
	if (!Number.isInteger(httpPort)) {
		throw new TypeError("Argument 'httpPort' must be an integer.");
	}
	if (httpsConfiguration && !(httpsConfiguration instanceof HTTPSServerConfiguration)) {
		throw new TypeError("Argument 'httpsConfiguration' must be of type 'HTTPSServerConfiguration'.");
	}

	let httpMode = !httpsConfiguration;

	if (cluster.isMaster) {
		Logger.log("STARTING GLENCOE...");
		Logger.log(`Node.js version: ${process.version}`);
		Logger.log(`Mode: ${httpMode ? "Single process HTTP" : "Multiple process HTTPS"}`);
	}

	if (cluster.isMaster && !httpMode) {
		Logger.success(`${getProcessType()} process is running.`);

		let numberOfCPUCores = os.cpus().length;
		Logger.log(`Number of CPU cores: ${numberOfCPUCores}`);

		forkWorkers(numberOfCPUCores);
	}
	else {
		setupWorker(httpPort, httpsConfiguration, redisConfiguration, oAuthConfiguration);
	}
};

function forkWorkers(count) {
	cluster.on("exit", onWorkerExit);

	for (let i = 0; i < count; i++) {
		cluster.fork();
	}
}

function onWorkerExit(worker, code) {
	let message = `Worker process ${worker.process.pid} exited with code ${code}.`;

	if (code === 0) {
		Logger.log(message);
	}
	else {
		Logger.error(message);

		Logger.log("Restarting worker process...");
		cluster.fork();
	}
}

function setupWorker(httpPort, httpsConfiguration = null, redisConfiguration = null, oAuthConfiguration = null) {
	let app = setupExpressApp(redisConfiguration, oAuthConfiguration);

	startHTTPServer(app, httpPort, httpsConfiguration);

	if (httpsConfiguration) {
		startHTTPSServer(app, httpsConfiguration);
	}
}

function setupExpressApp(redisConfiguration = null, oAuthConfiguration = null) {
	let app = express();

	app.use(compression());

	if (redisConfiguration && oAuthConfiguration) {
		setupSessionManagement(app, redisConfiguration);
		app.use("/account", AccountRouter.create(oAuthConfiguration));
	}

	app.use("/solver", SolverRouter.create());
	app.use(`${exports.WEBAPP_ROUTE}/md`, MarkdownRouter.create());
	app.use(exports.WEBAPP_ROUTE, express.static(path.join(path.dirname(require.main.filename), "webapp")));
	app.use("/", express.static(path.join(path.dirname(require.main.filename), "webpage")));

	return app;
}

function setupSessionManagement(app, redisConfiguration) {
	app.use(bodyParser.urlencoded({ extended: false }));
	app.use(session({
		store: new RedisStore(redisConfiguration),
		secret: "BmrkDTMKX2MGYl69",
		saveUninitialized: false,
		resave: false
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
		Logger.success(`${getProcessType()} process is listening for HTTP requests on port ${httpPort}.`);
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
		Logger.success(`${getProcessType()} process is listening for HTTPS requests on port ${httpsPort}.`);
	}).on("error", error => {
		Logger.error(`Unable to start HTTPS server on port ${httpsPort}: ${error.message}`, false);
	});
}

function getProcessType() {
	return cluster.isMaster ? "Master" : "Worker";
}
