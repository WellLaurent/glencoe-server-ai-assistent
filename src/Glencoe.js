const fs = require('fs');

const parseArguments = require('minimist');

const Database = require('./db/Database');
const DatabaseBinding = require('./db/DatabaseBinding');
const Email = require('./Email');
const HTTPServer = require('./http/HTTPServer');
const HTTPSServerConfiguration = require('./http/HTTPSServerConfiguration');
const HTTPSServerCredentials = require('./http/HTTPSServerCredentials');
const I18N = require('./I18N');
const License = require('./License');
const Logger = require('./Logger');

const CHECK_LICENSE_INTERVAL = 3 * 60 * 60 * 1000;

let args = null;

(function main () {
  args = parseArguments(process.argv.slice(2));

  if (args.help) {
    printUsage();
    process.exit();
  }

  const licenseKey = getLicenseKey();
  if (!licenseKey) {
    process.exit(1);
  }

  if (!License.isValid(licenseKey)) {
    Logger.error(I18N.td('InvalidLicense'), false);
    process.exit(1);
  } else {
    setInterval(checkLicense, CHECK_LICENSE_INTERVAL);
  }

  const httpPort = getHTTPPort();

  const httpsConfiguration = getHTTPSConfiguration();
  if (!args.http && !httpsConfiguration) {
    process.exit(1);
  }

  if (args.postgresql || args.couchdb || args.redis || args.smtp || args.google) {
    if (args.postgresql && args.couchdb) {
      Logger.error('Arguments --postgresql and --couchdb are mutually exclusive', false);
      process.exit(1);
    }

    let dbBinding = null;
    let dbConnection = null;

    if (args.postgresql) {
      dbBinding = DatabaseBinding.POSTGRESQL;
      dbConnection = getDBConnection('postgresql');
    } else if (args.couchdb) {
      dbBinding = DatabaseBinding.COUCHDB;
      dbConnection = getDBConnection('couchdb');
    }

    if (!(dbBinding && dbConnection)) {
      process.exit(1);
    }

    const redisConnection = getRedisConnection();
    if (!redisConnection) {
      process.exit(1);
    }

    const smtpConnection = getSMTPConnection();
    if (!smtpConnection) {
      process.exit(1);
    }

    let googleOAuthClientConfiguration = null;
    if (args.google) {
      googleOAuthClientConfiguration = getGoogleOAuthClientConfiguration();
      if (!googleOAuthClientConfiguration) {
        process.exit(1);
      }
    }

    Email.setup(smtpConnection);

    Database.setup(dbBinding, dbConnection, error => {
      if (error) {
        Logger.error(`Unable to setup database: ${error.message}`, false);
        process.exit(1);
      } else {
        HTTPServer.start(httpPort, httpsConfiguration, redisConnection, { google: googleOAuthClientConfiguration });
      }
    });
  } else {
    HTTPServer.start(httpPort, httpsConfiguration);
  }
})();

function printUsage () {
  Logger.log('Usage: glencoe-server --license PATH_TO_LICENSE (--http [PORT_NO] | --cert PATH_TO_CERT --key PATH_TO_KEY) [(--postgresql PATH_TO_POSTGRESQL_JSON | --couchdb PATH_TO_COUCHDB_JSON) --redis PATH_TO_REDIS_JSON --smtp PATH_TO_SMTP_JSON [--google PATH_TO_GOOGLE_OAUTH2_JSON]]\n', false);
  Logger.log('   --help         Prints this usage information.', false);
  Logger.log('', false);
  Logger.log('   --license      Path to license file.', false);
  Logger.log('', false);
  Logger.log(`   --http         Starts a HTTP server if set. The port number may be given (Default: ${HTTPServer.DEFAULT_HTTP_PORT}).`, false);
  Logger.log(`                  Otherwise starts a HTTPS server on port ${HTTPServer.DEFAULT_HTTPS_PORT} and a redirecting HTTP server on port ${HTTPServer.DEFAULT_HTTP_PORT}.`, false);
  Logger.log('   --cert         Path to SSL public certificate file for HTTPS in PEM format. Mandatory if --http is not set.', false);
  Logger.log('   --key          Path to SSL private key file for HTTPS in PEM format. Mandatory if --http is not set.', false);
  Logger.log('', false);
  Logger.log('   --postgresql   Path to PostgreSQL connection file in JSON format. Mandatory JSON properties: protocol, host, port, username, password.', false);
  Logger.log('   --couchdb      Path to CouchDB connection file in JSON format. Mandatory JSON properties: protocol, host, port, username, password.', false);
  Logger.log('   --redis        Path to Redis connection file in JSON format. Mandatory if --postgresql or --couchdb is set. Mandatory JSON properties: host, port. Optional JSON properties: password.', false);
  Logger.log('   --smtp         Path to SMTP connection file in JSON format. Mandatory if --postgresql or --couchdb is set. Mandatory JSON properties: from, host, port. Optional JSON properties: username, password.', false);
  Logger.log('   --google       Path to Google OAuth 2.0 client ID file in JSON format. Mandatory JSON properties: clientID, clientSecret, callbackURL.', false);
}

function checkLicense () {
  try {
    if (!License.check(getFile('license'))) {
      Logger.error(I18N.td('InvalidLicense'));
    }
  } catch (error) {
    License.invalidate();
    Logger.error(`Unable to read license file: ${error.message}`);
  }
}

function getHTTPPort () {
  return args.http && Number.isInteger(args.http) ? args.http : HTTPServer.DEFAULT_HTTP_PORT;
}

function getHTTPSConfiguration () {
  let configuration = null;

  if (!args.http) {
    try {
      const credentials = new HTTPSServerCredentials(getSSLPublicCertificate(), getSSLPrivateKey());
      configuration = new HTTPSServerConfiguration(getHTTPSPort(), credentials);
    } catch (error) {
      Logger.error(`Unable to read HTTPS configuration: ${error.message}`, false);
      configuration = null;
    }
  }

  return configuration;
}

function getHTTPSPort () {
  return HTTPServer.DEFAULT_HTTPS_PORT;
}

function getLicenseKey () {
  let licenseKey = null;

  try {
    licenseKey = getFile('license');
  } catch (error) {
    Logger.error(`Unable to read license file: ${error.message}`, false);
    licenseKey = null;
  }

  return licenseKey;
}

function getSSLPublicCertificate () {
  return getFile('cert');
}

function getSSLPrivateKey () {
  return getFile('key');
}

function getFile (argument) {
  let file = null;

  const filePath = args[argument];
  if (!filePath) {
    throw new Error(`Argument --${argument} is mandatory`);
  } else if (!fs.existsSync(filePath)) {
    throw new Error(`File '${filePath}' does not exist`);
  } else {
    file = fs.readFileSync(filePath).toString();
  }

  return file;
}

function getDBConnection (argument) {
  return getConfigurationFile(argument, {
    protocol: 'string',
    host: 'string',
    port: 'number',
    username: 'string',
    password: 'string'
  });
}

function getRedisConnection () {
  return getConfigurationFile('redis', {
    host: 'string',
    port: 'number'
  });
}

function getSMTPConnection () {
  return getConfigurationFile('smtp', {
    from: 'string',
    host: 'string',
    port: 'number'
  });
}

function getGoogleOAuthClientConfiguration () {
  return getConfigurationFile('google', {
    clientID: 'string',
    clientSecret: 'string',
    callbackURL: 'string'
  });
}

function getConfigurationFile (argument, mandatoryProperties) {
  let configurationFile = null;

  try {
    const filePath = args[argument];
    if (!filePath) {
      throw new Error(`Argument --${argument} is mandatory`);
    } else if (!fs.existsSync(filePath)) {
      throw new Error(`File '${filePath}' does not exist`);
    } else {
      configurationFile = JSON.parse(fs.readFileSync(filePath).toString());

      for (const property in mandatoryProperties) {
        if (!configurationFile[property]) {
          throw new Error(`Property '${property}' is mandatory`);
        }

        const expectedType = mandatoryProperties[property];
        if (typeof configurationFile[property] !== expectedType) {
          throw new TypeError(`Property '${property}' must be of type '${expectedType}'`);
        }
      }
    }
  } catch (error) {
    Logger.error(`Unable to read file '${argument}': ${error.message}`, false);
    configurationFile = null;
  }

  return configurationFile;
}
