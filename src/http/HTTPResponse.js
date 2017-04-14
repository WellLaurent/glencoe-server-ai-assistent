class HTTPResponse {
	constructor(type, data = null) {
		if (TYPES.includes(type)) {
			this.type = type;
			this.data = data;
		}
		else {
			throw new Error(`HTTP reponse type ${type} does not exist.`);
		}
	}
}

const TYPES = [HTTPResponse.LIST = "LIST", HTTPResponse.RESULT = "RESULT", HTTPResponse.ERROR = "ERROR"];

module.exports = HTTPResponse;
