const FeatureModel = require("./FeatureModel");
const CouchDB = require("../CouchDB");

class User {
	constructor(id, name, email) {
		this._id = id;
		this.name = name;
		this.email = email;
		this.firstSignIn = null;
		this.lastSignIn = null;
		this.settings = null;
	}

	static login(user, callback) {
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
					let userDatabaseName = FeatureModel.getDatabaseName(user._id);
					CouchDB.testDatabase(userDatabaseName, error => {
						if (error) {
							CouchDB.createDatabase(userDatabaseName, error => {
								if (error) {
									callback(new Error(`Unable to create database for user '${user._id}'.`), null);
								}
								else {
									callback(null, null);
								}
							});
						}
						else {
							callback(null, null);
						}
					});
				}
			});
		});
	}

	static storeSettings(id, settings, callback) {
		User.restore(id, (error, existingUser) => {
			if (error) {
				callback(new Error(`User '${id}' does not exist.`), null);
			}
			else {
				existingUser.settings = settings;

				CouchDB.getDatabase(User.DB_NAME).insert(existingUser, error => {
					if (error) {
						callback(new Error(`Unable to insert user '${existingUser._id}'.`), null);
					}
					else {
						callback(null, null);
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
				callback(null, User.fromDocument(existingUserDocument));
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
								callback(null, null);
							}
						});
					}
				});
			}
		});
	}

	static fromDocument(document) {
		let user = new User(document._id, document.name, document.email);
		user._rev = document._rev;
		user.firstSignIn = document.firstSignIn;
		user.lastSignIn = document.lastSignIn;
		user.settings = document.settings;
		return user;
	}
}

User.DB_NAME = "glencoe-users";

module.exports = User;
