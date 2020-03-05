const nano = require("nano");

const USERS_DATABASE_NAME = "users";

const SECURITY_OBJECT_DOC_NAME = "_security";

let client = null;
let username = null;

/* Setup */

exports.setup = function (connection, callback) {
	client = nano(`${connection.protocol}://${connection.username}:${connection.password}@${connection.host}:${connection.port}`);
	username = connection.username;

	createUsersDatabase(callback);
};

function createUsersDatabase(callback) {
	testDatabase(USERS_DATABASE_NAME, error => {
		if (error) {
			createDatabase(USERS_DATABASE_NAME, callback);
		}
		else {
			callback(null, null);
		}
	});
}

/* User */

exports.createUser = function (user, callback) {
	createModelsDatabaseForUser(user, error => {
		if (error) {
			callback(new Error(`Unable to create database '${user.id}': ${error.message}`), null);
		}
		else {
			user._id = user.id;
			delete user.id;
			getDatabase(USERS_DATABASE_NAME).insert(user, (error, createdUser) => {
				if (error) {
					callback(error, null);
				}
				else {
					createdUser.id = createdUser._id;
					delete createdUser._id;
					delete createdUser._rev;
					callback(null, createdUser);
				}
			});
		}
	});
};

function createModelsDatabaseForUser(user, callback) {
	testDatabase(user.id, error => {
		if (error) {
			createDatabase(user.id, callback);
		}
		else {
			callback(null, null);
		}
	});
}

exports.storeUser = function (user, callback) {
	restoreUser(user.id, (error, restoredUser) => {
		if (error) {
			callback(error, null);
		}
		else {
			user._id = restoredUser._id;
			user._rev = restoredUser._rev;
			delete user.id;
			getDatabase(USERS_DATABASE_NAME).insert(user, (error, storedUser) => {
				if (error) {
					callback(error, null);
				}
				else {
					storedUser.id = storedUser._id;
					delete storedUser._id;
					delete storedUser._rev;
					callback(null, storedUser);
				}
			});
		}
	});
};

exports.restoreUser = function (userId, callback) {
	restoreUser(userId, (error, restoredUser) => {
		if (error) {
			callback(error, null);
		}
		else {
			restoredUser.id = restoredUser._id;
			delete restoredUser._id;
			delete restoredUser._rev;
			callback(null, restoredUser);
		}
	});
};

exports.deleteUser = function (userId, callback) {
	restoreUser(userId, (error, restoredUser) => {
		if (error) {
			callback(error, null);
		}
		else {
			deleteAllFeatureModels(userId, error => {
				if (error) {
					callback(error, null);
				}
				else {
					getDatabase(USERS_DATABASE_NAME).destroy(restoredUser._id, restoredUser._rev, error => {
						if (error) {
							callback(error, null);
						}
						else {
							callback(null, null);
						}
					});
				}
			});
		}
	});
};

function restoreUser(userId, callback) {
	getDatabase(USERS_DATABASE_NAME).get(userId, callback);
}

function normalize(document) {
	// TODO
}

/* FeatureModel */

exports.storeFeatureModel = function (featureModel, callback) {
	restoreFeatureModel(featureModel.userId, featureModel.id, (error, restoredFeatureModel) => {
		if (error) {
			featureModel._id = removeLeadingUnderscores(featureModel.id);
			delete featureModel.id;
			getDatabase(featureModel.userId).insert(featureModel, callback);
		}
		else {
			featureModel._id = restoredFeatureModel._id;
			featureModel._rev = restoredFeatureModel._rev;
			delete featureModel.id;
			getDatabase(featureModel.userId).insert(featureModel, callback);
		}
	});
};

exports.restoreFeatureModel = function (userId, featureModelId, callback) {
	restoreFeatureModel(userId, featureModelId, callback, true);
};

exports.deleteFeatureModel = function (userId, featureModelId, callback) {
	restoreFeatureModel(userId, featureModelId, (error, restoredFeatureModel) => {
		if (error) {
			callback(error, null);
		}
		else {
			getDatabase(userId).destroy(restoredFeatureModel._id, restoredFeatureModel._rev, callback);
		}
	});
};

function restoreFeatureModel(userId, featureModelId, callback, removeCouchDBProperties = false) {
	getDatabase(userId).get(removeLeadingUnderscores(featureModelId), (error, restoredFeatureModel) => {
		if (error) {
			callback(error, null);
		}
		else {
			if (removeCouchDBProperties) {
				restoredFeatureModel.id = restoredFeatureModel._id;
				delete restoredFeatureModel._id;
				delete restoredFeatureModel._rev;
			}

			callback(null, restoredFeatureModel);
		}
	});
}

function removeLeadingUnderscores(id) {
	while (id[0] === "_") {	// CouchDB does not allow value of _id starting with underscore
		id = id.substring(1);
	}
	return id;
}

exports.restoreAllFeatureModels = function (userId, callback) {
	getDatabase(userId).list({ include_docs: true }, (error, result) => {	// eslint-disable-line camelcase
		if (error) {
			callback(error, null);
		}
		else {
			callback(null, result.rows.map(row => row.doc.gfm));
		}
	});
};

function deleteAllFeatureModels(userId, callback) {
	client.db.destroy(userId, callback);
}

/* Common */

function testDatabase(databaseName, callback) {
	getSecurityObject(databaseName, error => {
		if (error) {
			callback(new Error(`Unable to access database '${databaseName}'`), null);
		}
		else {
			callback(null, null);
		}
	});
}

function createDatabase(databaseName, callback) {
	client.db.create(databaseName, error => {
		if (error) {
			callback(new Error(`Unable to create database '${databaseName}'`), null);
		}
		else {
			addDatabaseMember(databaseName, error => {
				if (error) {
					callback(new Error(`Unable to add member to database '${databaseName}'`), null);
				}
				else {
					callback(null, getDatabase(databaseName));
				}
			});
		}
	});
}

function addDatabaseMember(databaseName, callback) {
	getSecurityObject(databaseName, (error, securityObject) => {
		if (error) {
			callback(error, null);
		}
		else {
			securityObject.members = securityObject.members || {};
			securityObject.members.names = securityObject.members.names || [];
			securityObject.members.names.push(username);

			client.request({
				db: databaseName,
				method: "PUT",
				doc: SECURITY_OBJECT_DOC_NAME,
				body: securityObject
			}, error => {
				if (error) {
					callback(new Error(`Unable to update security object for database '${databaseName}'`), null);
				}
				else {
					callback(null, null);
				}
			});
		}
	});
}

function getSecurityObject(databaseName, callback) {
	getDatabase(databaseName).get(SECURITY_OBJECT_DOC_NAME, (error, securityObject) => {
		if (error) {
			callback(new Error(`Unable to get security object for database '${databaseName}'`), null);
		}
		else {
			callback(null, securityObject);
		}
	});
}

function getDatabase(databaseName) {
	return client.use(databaseName);
}
