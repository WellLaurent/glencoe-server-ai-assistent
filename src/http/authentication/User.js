const Users = {};	// TODO: move to redis

class User {
	constructor(id, name, email) {
		this.id = id;
		this.name = name;
		this.email = email;
	}

	store() {
		Users[this.id] = this;
	}

	static findById(id) {
		return Users[id];
	}

	static fromGoogleProfile(profile) {
		return new User(profile.id, profile.displayName, profile.emails[0].value);
	}
}

module.exports = User;
