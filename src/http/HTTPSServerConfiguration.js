const HTTPSServerCredentials = require("./HTTPSServerCredentials");

class HTTPSServerConfiguration {
	constructor(port, credentials) {
		if (!Number.isInteger(port)) {
			throw new TypeError("Argument 'port' must be an integer.");
		}
		if (!(credentials instanceof HTTPSServerCredentials)) {
			throw new TypeError("Argument 'credentials' must be of type 'HTTPSServerCredentials'.");
		}

		this.port = port;
		this.credentials = credentials;
	}

	getPort() {
		return this.port;
	}

	getCredentials() {
		return this.credentials;
	}
}

module.exports = HTTPSServerConfiguration;
