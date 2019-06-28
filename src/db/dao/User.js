const crypto = require("crypto");

const AuthenticationProvider = require("glencoe-lib").AuthenticationProvider;

const CouchDB = require("../CouchDB");
const FeatureModel = require("./FeatureModel");

class User {
	constructor(authenticationProvider, id, email, password = null, options = null) {
		if (!Object.values(AuthenticationProvider).includes(authenticationProvider)) {
			throw new TypeError(`Unknown authentication provider '${authenticationProvider}'`);
		}
		this.authenticationProvider = authenticationProvider;

		if (typeof id !== "string" || id.length === 0) {
			throw new TypeError("Argument 'localId' must be a non-empty string");
		}
		this._id = `${authenticationProvider}-${id}`;

		if (typeof email !== "string" || email.length === 0) {
			throw new TypeError("Argument 'email' must be a non-empty string");
		}
		this.email = email;

		this.password = password;

		if (options) {
			this[authenticationProvider] = options;
		}

		this.lastResetRequest = null;
		this.resetCode = null;

		this.activated = false;
		this.activationCode = User.generateCode();

		this.firstSignIn = null;
		this.lastSignIn = null;

		this.settings = null;
	}

	static signin(user, callback) {
		User.restore(user._id, (error, existingUser) => {
			let now = new Date().toUTCString();
			user.lastSignIn = now;

			if (existingUser) {
				user._rev = existingUser._rev;
				user.firstSignIn = existingUser.firstSignIn;
				user.settings = existingUser.settings;
			}
			else {
				user.firstSignIn = now;
			}

			CouchDB.getDatabase(User.DB_NAME).insert(user, error => {
				if (error) {
					callback(new Error(`Unable to insert user '${user._id}'.`), null);
				}
				else {
					CouchDB.testDatabase(user._id, error => {
						if (error) {
							CouchDB.createDatabase(user._id, error => {
								if (error) {
									callback(new Error(`Unable to create database for user '${user._id}'.`), null);
								}
								else {
									callback(null, user);
								}
							});
						}
						else {
							callback(null, user);
						}
					});
				}
			});
		});
	}

	static activate(id, callback) {
		User.restore(id, (error, user) => {
			if (error) {
				callback(new Error(`User '${id}' does not exist.`), null);
			}
			else {
				user.activated = true;
				user.activationCode = null;

				User.insert(user, callback);
			}
		});
	}

	static storeSettings(id, settings, callback) {
		User.restore(id, (error, user) => {
			if (error) {
				callback(new Error(`User '${id}' does not exist.`), null);
			}
			else {
				user.settings = settings;

				User.insert(user, callback);
			}
		});
	}

	static requestResetPassword(id, callback) {
		User.restore(id, (error, user) => {
			if (error) {
				callback(new Error(`User '${id}' does not exist.`), null);
			}
			else {
				user.lastResetRequest = Date.now();
				user.resetCode = User.generateCode();

				User.insert(user, callback);
			}
		});
	}

	static resetPassword(id, password, callback) {
		User.restore(id, (error, user) => {
			if (error) {
				callback(new Error(`User '${id}' does not exist.`), null);
			}
			else {
				user.password = password;
				user.lastResetRequest = null;
				user.resetCode = null;

				User.insert(user, callback);
			}
		});
	}

	static delete(id, callback) {
		User.restore(id, (error, user) => {
			if (error) {
				callback(new Error(`User '${id}' does not exist.`), null);
			}
			else {
				FeatureModel.deleteAll(user._id, error => {
					if (error) {
						callback(new Error(`Unable to delete feature models of user '${user._id}'.`), null);
					}
					else {
						CouchDB.getDatabase(User.DB_NAME).destroy(user._id, user._rev, error => {
							if (error) {
								callback(new Error(`Unable to delete user '${user._id}'.`), null);
							}
							else {
								callback(null, id);
							}
						});
					}
				});
			}
		});
	}

	static restore(id, callback) {
		CouchDB.getDatabase(User.DB_NAME).get(id, (error, existingUserDocument) => {
			if (error) {
				callback(new Error(`Unable to get user '${id}'.`), null);
			}
			else {
				callback(null, existingUserDocument);
			}
		});
	}

	static insert(user, callback) {
		CouchDB.getDatabase(User.DB_NAME).insert(user, error => {
			if (error) {
				callback(new Error(`Unable to insert user '${user._id}'.`), null);
			}
			else {
				callback(null, user);
			}
		});
	}

	static generateCode() {
		return crypto.randomBytes(6).readUIntBE(0, 6).toString().slice(0, 6);
	}
}

User.DB_NAME = "users";

module.exports = User;
