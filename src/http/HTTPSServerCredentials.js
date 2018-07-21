class HTTPSServerCredentials {
	constructor(publicKey, privateKey) {
		if (typeof publicKey !== "string") {
			throw new TypeError("Argument 'publicKey' must be of type 'string'.");
		}
		if (typeof privateKey !== "string") {
			throw new TypeError("Argument 'privateKey' must be of type 'string'.");
		}

		this._publicKey = publicKey;
		this._privateKey = privateKey;
	}

	get publicKey() {
		return this._publicKey;
	}

	get privateKey() {
		return this._privateKey;
	}
}

module.exports = HTTPSServerCredentials;
