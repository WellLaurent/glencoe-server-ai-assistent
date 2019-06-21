const HTTPResponseType = require("glencoe-lib").HTTPResponseType;

class HTTPResponse {
	constructor(type, data = null) {
		if (!Object.values(HTTPResponseType).includes(type)) {
			throw new TypeError(`HTTP response type '${type}' does not exist.`);
		}

		this.type = type;
		this.data = data;
	}
}

module.exports = HTTPResponse;
