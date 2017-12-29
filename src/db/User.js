const CouchDB = require("./CouchDB");
const Logger = require("../Logger");

class User {
	constructor(_id, name, email) {
		this._id = _id;
		this.name = name;
		this.email = email;
	}

	store() {
		let db = CouchDB.getDatabase(User.DB_NAME);

		db.get(this._id, (error, document) => {
			let now = new Date().toUTCString();
			this.firstSignIn = now;
			this.lastSignIn = now;

			if (!error) {
				this._rev = document._rev;
				this.firstSignIn = document.firstSignIn;
			}

			db.insert(this, error => {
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

User.DB_NAME = "glencoe-users";

module.exports = User;
