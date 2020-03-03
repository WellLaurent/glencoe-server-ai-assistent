const nano = require("nano");

const USERS_DATABASE_NAME = "users";
const REQUIRED_DATABASES = [USERS_DATABASE_NAME];

const SECURITY_OBJECT_DOC_NAME = "_security";

let client = null;
let username = null;

/* Setup */

exports.setup = function (connection, callback) {
	client = nano(`${connection.protocol}://${connection.username}:${connection.password}@${connection.host}:${connection.port}`);
	username = connection.username;

	let requiredDatbases = new Set(REQUIRED_DATABASES);
	for (let databaseName of requiredDatbases) {
		createRequiredDatabase(databaseName, callback);
	}
};

function createRequiredDatabase(databaseName, callback) {
	testDatabase(databaseName, error => {
		if (error) {
			createDatabase(databaseName, error => {
				if (error) {
					callback(error, null);
				}
				else {
					onCreatedRequiredDatabase(databaseName, () => {
						callback(null, null);
					});
				}
			});
		}
		else {
			onCreatedRequiredDatabase(databaseName, () => {
				callback(null, null);
			});
		}
	});
}

function onCreatedRequiredDatabase(databaseName, callback) {
	REQUIRED_DATABASES.delete(databaseName);
	if (REQUIRED_DATABASES.size === 0) {
		callback();
	}
}

/* User */

exports.createUser = function (user, callback) {
	createDatabaseForUser(user, error => {
		if (error) {
			callback(new Error(`Unable to create database for user '${user._id}'`), null);
		}
		else {
			getDatabase(USERS_DATABASE_NAME).insert(user, callback);
		}
	});
};

function createDatabaseForUser(user, callback) {
	testDatabase(user._id, error => {
		if (error) {
			createDatabase(user._id, callback);
		}
		else {
			callback(null, null);
		}
	});
}

exports.storeUser = function (user, callback) {
	exports.restoreUser(user._id, (error, restoredUser) => {
		if (error) {
			callback(error, null);
		}
		else {
			user._rev = restoredUser._rev;
			getDatabase(USERS_DATABASE_NAME).insert(user, callback);
		}
	});
};

exports.restoreUser = function (id, callback) {
	getDatabase(USERS_DATABASE_NAME).get(id, callback);
};

exports.deleteUser = function (id, callback) {
	exports.restoreUser(id, (error, restoredUser) => {
		if (error) {
			callback(error, null);
		}
		else {
			getDatabase(USERS_DATABASE_NAME).destroy(id, restoredUser._rev, callback);
		}
	});
};

/* FeatureModel */

exports.storeFeatureModel = function (featureModel, callback) {
	exports.restoreFeatureModel(featureModel.userId, featureModel._id, (error, restoredFeatureModel) => {
		if (error) {
			callback(error, null);
		}
		else {
			featureModel._id = removeLeadingUnderscores(featureModel._id);
			featureModel._rev = restoredFeatureModel._rev;
			getDatabase(featureModel.userId).insert(featureModel, callback);
		}
	});
};

exports.restoreFeatureModel = function (userId, featureModelId, callback) {
	getDatabase(userId).get(removeLeadingUnderscores(featureModelId), callback);
};

exports.deleteFeatureModel = function (userId, featureModelId, callback) {
	exports.restoreFeatureModel(userId, featureModelId, (error, restoredFeatureModel) => {
		if (error) {
			callback(error, null);
		}
		else {
			getDatabase(userId).destroy(removeLeadingUnderscores(featureModelId), restoredFeatureModel._rev, callback);
		}
	});
};

function removeLeadingUnderscores(id) {
	while (id[0] === "_") {	// CouchDB does not allow _id starting with underscore
		id = id.substring(1);
	}
	return id;
}

exports.restoreAllFeatureModels = function (userId, callback) {
	getDatabase(userId).list({ include_docs: true }, (error, body) => {	// eslint-disable-line camelcase
		if (error) {
			callback(null, []);
		}
		else {
			callback(null, body.rows.map(row => row.doc));
		}
	});
};

exports.deleteAllFeatureModels = function (userId, callback) {
	client.db.destroy(userId, callback);
};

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
