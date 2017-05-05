class HTTPSServerCredentials {
	constructor(publicCertificate, privateKey) {
		if (typeof publicCertificate !== "string") {
			throw new TypeError("Argument 'publicCertificate' must be of type 'string'.");
		}
		if (typeof privateKey !== "string") {
			throw new TypeError("Argument 'privateKey' must be of type 'string'.");
		}

		this.publicCertificate = publicCertificate;
		this.privateKey = privateKey;
	}

	getPublicCertificate() {
		return this.publicCertificate;
	}

	getPrivateKey() {
		return this.privateKey;
	}
}

module.exports = HTTPSServerCredentials;
