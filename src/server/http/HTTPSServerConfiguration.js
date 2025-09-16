const HTTPSServerCredentials = require('./HTTPSServerCredentials');

class HTTPSServerConfiguration {
  constructor (port, credentials) {
    if (!Number.isInteger(port)) {
      throw new TypeError("Argument 'port' must be an integer");
    }
    if (!(credentials instanceof HTTPSServerCredentials)) {
      throw new TypeError("Argument 'credentials' must be of type 'HTTPSServerCredentials'");
    }

    this._port = port;
    this._credentials = credentials;
  }

  get port () {
    return this._port;
  }

  get credentials () {
    return this._credentials;
  }
}

module.exports = HTTPSServerConfiguration;
