const crypto = require("crypto");

const AuthenticationProvider = require("glencoe-lib").AuthenticationProvider;

const Database = require("../Database");

class User {
	constructor(authenticationProvider, id, email, password = null) {
		if (!Object.values(AuthenticationProvider).includes(authenticationProvider)) {
			throw new TypeError(`Unknown authentication provider '${authenticationProvider}'`);
		}
		this.authenticationProvider = authenticationProvider;

		if (typeof id !== "string" || id.length === 0) {
			throw new TypeError("Argument 'id' must be a non-empty string");
		}
		this.id = `${authenticationProvider}-${id}`;

		if (typeof email !== "string" || email.length === 0) {
			throw new TypeError("Argument 'email' must be a non-empty string");
		}
		this.email = email;

		this.password = password;

		this.lastResetRequest = null;
		this.resetCode = null;

		this.activated = false;	// TODO: set to true for google
		this.activationCode = generateCode();

		this.firstSignIn = null;
		this.lastSignIn = null;

		this.settings = null;
	}

	static create(user, callback) {
		User.restore(user.id, (error, restoredUser) => {
			if (!error) {
				callback(new Error(`Unable to create user: User '${restoredUser.id}' already exists`), null);	// TODO: eliminate redundant messages
			}
			else {
				Database.createUser(user, error => {
					if (error) {
						callback(error, null);
					}
					else {
						callback(null, user);
					}
				});
			}
		});
	}

	static signin(id, callback) {
		User.restore(id, (error, restoredUser) => {
			if (error) {
				callback(new Error(`Unable to sign in: ${error.message}`), null);
			}
			else {
				let now = new Date().toUTCString();
				if (!restoredUser.firstSignIn) {
					restoredUser.firstSignIn = now;
				}
				restoredUser.lastSignIn = now;

				User.store(restoredUser, callback);
			}
		});
	}

	static activate(id, callback) {
		User.restore(id, (error, restoredUser) => {
			if (error) {
				callback(new Error(`Unable to activate: ${error.message}`), null);
			}
			else {
				restoredUser.activated = true;
				restoredUser.activationCode = null;

				User.store(restoredUser, callback);
			}
		});
	}

	static storeSettings(id, settings, callback) {
		User.restore(id, (error, restoredUser) => {
			if (error) {
				callback(new Error(`Unable to store settings: ${error.message}`), null);
			}
			else {
				restoredUser.settings = settings;

				User.store(restoredUser, callback);
			}
		});
	}

	static requestResetPassword(id, callback) {
		User.restore(id, (error, restoredUser) => {
			if (error) {
				callback(new Error(`Unable to request password reset: ${error.message}`), null);
			}
			else {
				restoredUser.lastResetRequest = Date.now();
				restoredUser.resetCode = generateCode();

				User.store(restoredUser, callback);
			}
		});
	}

	static resetPassword(id, password, callback) {
		User.restore(id, (error, restoredUser) => {
			if (error) {
				callback(new Error(`Unable to reset password: ${error.message}`), null);
			}
			else {
				restoredUser.password = password;
				restoredUser.lastResetRequest = null;
				restoredUser.resetCode = null;

				User.store(restoredUser, callback);
			}
		});
	}

	static store(user, callback) {
		Database.storeUser(user, (error, storedUser) => {
			if (error) {
				callback(new Error(`Unable to store user '${user.id}': ${error.message}`), null);
			}
			else {
				callback(null, user);	// TODO: return input on each success Database call
			}
		});
	}

	static restore(id, callback) {
		Database.restoreUser(id, (error, restoredUser) => {
			if (error) {
				callback(new Error(`Unable to restore user '${id}': ${error.message}`), null);
			}
			else {
				callback(null, restoredUser);
			}
		});
	}

	static delete(id, callback) {
		Database.deleteUser(id, error => {
			if (error) {
				callback(new Error(`Unable to delete user '${id}': ${error.message}`), null);
			}
			else {
				callback(null, null);
			}
		});
	}
}

function generateCode() {
	return crypto.randomBytes(6).readUIntBE(0, 6).toString().slice(0, 6);
}

module.exports = User;
