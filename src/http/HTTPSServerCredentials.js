class HTTPSServerCredentials {
  constructor (publicCertificate, privateKey) {
    if (typeof publicCertificate !== 'string') {
      throw new TypeError("Argument 'publicCertificate' must be of type 'string'");
    }
    if (typeof privateKey !== 'string') {
      throw new TypeError("Argument 'privateKey' must be of type 'string'");
    }

    this._publicCertificate = publicCertificate;
    this._privateKey = privateKey;
  }

  get publicCertificate () {
    return this._publicCertificate;
  }

  get privateKey () {
    return this._privateKey;
  }
}

module.exports = HTTPSServerCredentials;
