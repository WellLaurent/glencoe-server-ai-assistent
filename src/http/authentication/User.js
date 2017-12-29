const nano = require("nano");

const Logger = require("../../Logger");

const COUCHDB_HOST = "localhost";
const COUCHDB_PORT = "5984";
const COUCHDB_USERNAME = "glencoe-server";
const COUCHDB_PASSWORD = "g4NuVX02eJRO37xI";

const COUCHDB_USERS_DB = "users";

const couchDBClient = nano(`http://${COUCHDB_USERNAME}:${COUCHDB_PASSWORD}@${COUCHDB_HOST}:${COUCHDB_PORT}`);
const usersDB = couchDBClient.use(COUCHDB_USERS_DB);

class User {
	constructor(_id, name, email) {
		this._id = _id;
		this.name = name;
		this.email = email;
	}

	store() {
		usersDB.get(this._id, (error, document) => {
			let now = new Date().toUTCString();
			this.firstSignIn = now;
			this.lastSignIn = now;

			if (!error) {
				this._rev = document._rev;
				this.firstSignIn = document.firstSignIn;
			}

			usersDB.insert(this, error => {
				if (error) {
					Logger.error(`Unable to store user in database: ${error.message}`);
				}
			});
		});
	}

	static fromGoogleProfile(profile) {
		return new User(profile.id, profile.displayName, profile.emails[0].value);
	}
}

module.exports = User;
