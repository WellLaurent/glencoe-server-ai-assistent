const httpContext = require('express-http-context'); // must be the first required module

const cluster = require('node:cluster');
const crypto = require('node:crypto');
const http = require('node:http');
const https = require('node:https');
const os = require('node:os');
const path = require('node:path');

const bodyParser = require('body-parser');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const express = require('express');
const passport = require('passport');
const redis = require('redis');

const session = require('express-session');
const RedisStore = require('connect-redis')(session);

const AccountRouter = require('./router/account/AccountRouter');
const ChatRouter = require('./router/ChatRouter');
const HTTPSServerConfiguration = require('./HTTPSServerConfiguration');
const I18N = require('../I18N');
const License = require('../License');
const Logger = require('../Logger');
const MarkdownRouter = require('./router/MarkdownRouter');
const Router = require('./router/Router');
const SolverRouter = require('./router/SolverRouter');

const MINIMAL_NUMBER_OF_WORKERS = 2;

const CSP_HEADER = 'Content-Security-Policy';

exports.DEFAULT_HTTP_PORT = 80;
exports.DEFAULT_HTTPS_PORT = 443;

exports.start = function (httpPort, httpsConfiguration = null, redisConfiguration = null) {
  if (!Number.isInteger(httpPort)) {
    throw new TypeError("Argument 'httpPort' must be an integer");
  }
  if (httpsConfiguration && !(httpsConfiguration instanceof HTTPSServerConfiguration)) {
    throw new TypeError("Argument 'httpsConfiguration' must be of type 'HTTPSServerConfiguration'");
  }

  const httpMode = !httpsConfiguration;

  if (cluster.isMaster) {
    Logger.log('STARTING GLENCOE...');
    Logger.log(`Node.js version: ${process.version}`);
    Logger.log(`Expiration date: ${License.getExpirationDate().toString()}`);
    Logger.log(`Mode: ${httpMode ? `HTTP on port ${httpPort}` : 'HTTPS'}`);
  }

  if (cluster.isMaster) {
    Logger.success('Master process is running');

    const numberOfCPUCores = Math.max(os.cpus().length, MINIMAL_NUMBER_OF_WORKERS);
    Logger.log(`Number of CPU cores: ${numberOfCPUCores}`);

    forkWorkers(numberOfCPUCores);
  } else {
    setupWorker(httpPort, httpsConfiguration, redisConfiguration);
  }
};

function forkWorkers (count) {
  cluster.on('exit', onWorkerExit);

  for (let i = 0; i < count; i++) {
    cluster.fork();
  }
}

function onWorkerExit (worker, code) {
  const message = `Worker process ${worker.process.pid} exited with code ${code}`;

  Logger.error(message);

  Logger.log('Restarting worker process...');
  cluster.fork();
}

function setupWorker (httpPort, httpsConfiguration = null, redisConfiguration = null) {
  const app = setupExpressApp(redisConfiguration);

  startHTTPServer(app, httpPort, httpsConfiguration);

  if (httpsConfiguration) {
    startHTTPSServer(app, httpsConfiguration);
  }
}

function setupExpressApp (redisConfiguration = null) {
  const app = express();

  app.set('x-powered-by', false);

  app.use(compression({
    filter: (request, response) => {
      if (request.path === '/chat') {
        return false;
      }

      return compression.filter(request, response);
    }
  }));
  app.use(cookieParser());
  app.use(bodyParser.json({ limit: 1024 * 1024 }));

  app.use((request, response, next) => {
    response.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' data:; media-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self';");
    response.setHeader('Referrer-Policy', 'same-origin');
    response.setHeader('X-Frame-Options', 'deny');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    return next();
  });

  if (redisConfiguration) {
    setupSessionManagement(app, redisConfiguration);
  }

  app.use((error, request, response, next) => {
    if (response.headersSent) {
      next(error);
    } else {
      Logger.error(error.message);
      exports.send(response, new Error(error.message), 400);
    }
  });

  setupContext(app);
  // no middleware should be used after setupContext()

  if (redisConfiguration) {
    app.use('/account', AccountRouter);
  }

  app.use('/solver', SolverRouter);
  app.use('/chat', ChatRouter);

  app.use(`${Router.WEBAPP_ROUTE}/md`, MarkdownRouter);

  app.get(Router.WEBAPP_ROUTE, (request, response) => {
    const nonce = crypto.randomBytes(32).toString('base64');

    let csp = response.getHeader(CSP_HEADER);
    csp = csp.replace('script-src', `script-src 'nonce-${nonce}'`);
    response.setHeader(CSP_HEADER, csp);

    Router.send(response, I18N.getIndexFile(request, nonce));
  });
  app.use(Router.WEBAPP_ROUTE, express.static(path.join(path.dirname(require.main.filename), '..', 'webapp')));

  app.use('/', express.static(path.join(path.dirname(require.main.filename), '..', 'webpage')));

  return app;
}

function setupSessionManagement (app, redisConfiguration) {
  const redisClient = redis.createClient(redisConfiguration);
  redisClient.on('error', Logger.error);

  app.use(session({
    store: new RedisStore({ client: redisClient }),
    secret: 'BmrkDTMKX2MGYl69',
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

function setupContext (app) {
  app.use(httpContext.middleware);

  app.use(async (request, response, next) => {
    try {
      httpContext.set(I18N.CONTEXT, I18N.getMatchingLocale(request));
      return next();
    } catch (error) {
      return next(error);
    }
  });
}

function startHTTPServer (app, httpPort, redirectToHTTPS) {
  const redirection = (request, response) => {
    response.writeHead(301, { Location: `https://${request.headers.host}${request.url}` });
    response.end();
  };

  const httpServer = http.createServer(redirectToHTTPS ? redirection : app);
  httpServer.listen(httpPort, () => {
    Logger.success(`${getProcessType()} process is listening for HTTP requests on port ${httpPort}`);
  }).on('error', error => {
    Logger.error(`Unable to start HTTP server on port ${httpPort}: ${error.message}`, false);
  });

  return httpServer;
}

function startHTTPSServer (app, configuration) {
  const httpsPort = configuration.port;

  const serverOptions = {
    cert: configuration.credentials.publicCertificate,
    key: configuration.credentials.privateKey
  };

  const httpsServer = https.createServer(serverOptions, app);
  httpsServer.listen(httpsPort, () => {
    Logger.success(`${getProcessType()} process is listening for HTTPS requests on port ${httpsPort}`);
  }).on('error', error => {
    Logger.error(`Unable to start HTTPS server on port ${httpsPort}: ${error.message}`, false);
  });

  return httpsServer;
}

function getProcessType () {
  return cluster.isMaster ? 'Master' : 'Worker';
}
