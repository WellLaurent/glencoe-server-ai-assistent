class HTTPResponse {
	constructor(type, data = null) {
		if (!TYPES.includes(type)) {
			throw new Error(`HTTP response type '${type}' does not exist.`);
		}

		this.type = type;
		this.data = data;
	}
}

const TYPES = [HTTPResponse.LIST = "LIST", HTTPResponse.RESULT = "RESULT", HTTPResponse.ERROR = "ERROR"];

module.exports = HTTPResponse;
