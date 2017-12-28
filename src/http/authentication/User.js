const COUCHDB_USERNAME = "glencoe-server";
const COUCHDB_PASSWORD = "5500trier";
const COUCHDB_USERS_DB = "users";

const nano = require("nano")(`http://${COUCHDB_USERNAME}:${COUCHDB_PASSWORD}@localhost:5984`);

const Logger = require("../../Logger");

const Users = {};	// TODO: move to redis

class User {
	constructor(id, name, email) {
		this.id = id;
		this.name = name;
		this.email = email;
	}

	store() {
		Users[this.id] = this;

		nano.use(COUCHDB_USERS_DB).insert(this, this.id, error => {
			if (error) {
				Logger.error(`STORE USER IN DB: FAIL\t${error.message}`);
			}
		});
	}

	static findById(id) {
		return Users[id];
	}

	static fromGoogleProfile(profile) {
		return new User(profile.id, profile.displayName, profile.emails[0].value);
	}
}

module.exports = User;
