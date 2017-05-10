const ResponseType = require("glencoe-lib").ResponseType;

class HTTPResponse {
	constructor(type, data = null) {
		if (!ResponseType.hasOwnProperty(type)) {
			throw new Error(`HTTP response type '${type}' does not exist.`);
		}

		this.type = type;
		this.data = data;
	}
}

module.exports = HTTPResponse;
