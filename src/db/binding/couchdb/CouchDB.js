const nano = require("nano");

const User = require("../../dao/User");

const REQUIRED_DATABASES = [User.DB_NAME];
const SECURITY_OBJECT_DOC_NAME = "_security";

let client = null;
let username = null;

/* init */

exports.init = function (connection, callback) {
	client = nano(`${connection.protocol}://${connection.username}:${connection.password}@${connection.host}:${connection.port}`);
	username = connection.username;

	let requiredDatbases = new Set(REQUIRED_DATABASES);
	for (let databaseName of requiredDatbases) {
		createRequiredDatabase(databaseName, callback);
	}
};

function createRequiredDatabase(databaseName, callback) {
	exports.testDatabase(databaseName, error => {
		if (error) {
			exports.createDatabase(databaseName, error => {
				if (error) {
					callback(error, null);
				}
				else {
					onCreatedRequiredDatabase(databaseName, () => {
						callback(null, client);
					});
				}
			});
		}
		else {
			onCreatedRequiredDatabase(databaseName, () => {
				callback(null, client);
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

exports.storeUser = function (user, callback) {
	exports.getDatabase(User.DB_NAME).insert(user, callback);
};

exports.restoreUser = function (id, callback) {
	exports.getDatabase(User.DB_NAME).get(id, callback);
};

exports.deleteUser = function (id, rev, callback) {
	exports.getDatabase(User.DB_NAME).destroy(id, rev, callback);
};

/* FeatureModel */

exports.restoreAllFeatureModels = function (userId, callback) {
	exports.getDatabase(userId).list({ include_docs: true }, (error, body) => {	// eslint-disable-line camelcase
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

exports.storeFeatureModel = function (featureModel, callback) {
	featureModel._id = removeLeadingUnderscores(featureModel._id);
	exports.getDatabase(featureModel.userId).insert(featureModel, callback);
};

exports.restoreFeatureModel = function (userId, featureModelId, callback) {
	exports.getDatabase(userId).get(removeLeadingUnderscores(featureModelId), callback);
};

exports.deleteFeatureModel = function (userId, featureModelID, featureModelRev, callback) {	// TODO: remove rev
	exports.getDatabase(userId).destroy(removeLeadingUnderscores(featureModelID), featureModelRev, callback);
};

function removeLeadingUnderscores(id) {
	while (id[0] === "_") {	// CouchDB does not allow _id starting with underscore
		id = id.substring(1);
	}
	return id;
}

/* Common */	// TOOD: check export

exports.testDatabase = function (databaseName, callback) {
	getSecurityObject(databaseName, error => {
		if (error) {
			callback(new Error(`Unable to access database '${databaseName}'`), null);
		}
		else {
			callback(null, exports.getDatabase(databaseName));
		}
	});
};

exports.createDatabase = function (databaseName, callback) {
	client.db.create(databaseName, error => {
		if (error) {
			callback(new Error(`Unable to create database '${databaseName}'`), null);
		}
		else {
			exports.addDatabaseMember(databaseName, error => {
				if (error) {
					callback(new Error(`Unable to add member to database '${databaseName}'`), null);
				}
				else {
					callback(null, exports.getDatabase(databaseName));
				}
			});
		}
	});
};

exports.addDatabaseMember = function (databaseName, callback) {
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
};

function getSecurityObject(databaseName, callback) {
	exports.getDatabase(databaseName).get(SECURITY_OBJECT_DOC_NAME, (error, securityObject) => {
		if (error) {
			callback(new Error(`Unable to get security object for database '${databaseName}'`), null);
		}
		else {
			callback(null, securityObject);
		}
	});
}

exports.getDatabase = function (databaseName) {
	return client.use(databaseName);
};




// Only for CouchDB -> when PostgreSQL call callback	// TODO
exports.initFeatureModelsForUser = function (id, user, callback) {
	if (db === Databasetype.couchDB) {
		CouchDB.testDatabase(id, error => {
			if (error) {
				CouchDB.createDatabase(id, error => {
					if (error) {
						callback(new Error(`Unable to init feature models for user: ${error.message}`), null);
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
	else {
		callback(null, user);
	}
};

