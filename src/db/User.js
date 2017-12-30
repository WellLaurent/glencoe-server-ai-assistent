const CouchDB = require("./CouchDB");

class User {
	constructor(_id, name, email) {
		this._id = _id;
		this.name = name;
		this.email = email;
	}

	store(callback) {
		User.restore(this._id, (error, document) => {
			let now = new Date().toUTCString();
			this.lastSignIn = now;

			if (error) {
				this.firstSignIn = now;
			}
			else {
				this.firstSignIn = document.firstSignIn;
				this._rev = document._rev;
			}

			CouchDB.getDatabase(User.DB_NAME).insert(this, callback);
		});
	}

	static restore(_id, callback) {
		CouchDB.getDatabase(User.DB_NAME).get(_id, callback);
	}

	static delete(_id, callback) {
		User.restore(_id, (error, document) => {
			if (error) {
				callback(new Error(`User with ID '${_id}' does not exist.`), null);
			}
			else {
				CouchDB.getDatabase(User.DB_NAME).destroy(_id, document._rev, callback);
			}
		});
	}

	static fromGoogleProfile(profile) {
		return new User(profile.id, profile.displayName, profile.emails[0].value);
	}
}

User.DB_NAME = "glencoe-users";

module.exports = User;
