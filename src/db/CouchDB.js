const nano = require("nano");

const User = require("./dao/User");

const SECURITY_OBJECT_DOC_NAME = "_security";

let requiredDatabases = new Set([User.DB_NAME]);	// TODO: compaction

let client = null;
let username = null;

exports.init = function (connection, requiredDatabaseNames, callback) {
	for (let requiredDatabaseName of requiredDatabaseNames) {
		requiredDatabases.add(requiredDatabaseName);
	}

	client = nano(`${connection.protocol}://${connection.username}:${connection.password}@${connection.host}:${connection.port}`);
	username = connection.username;

	for (let databaseName of requiredDatabases) {
		initRequiredDatabase(databaseName, callback);
	}
};

function initRequiredDatabase(databaseName, callback) {
	exports.testDatabase(databaseName, error => {
		if (error) {
			exports.createDatabase(databaseName, error => {
				if (error) {
					callback(error, null);
				}
				else {
					if (error) {
						callback(error, null);
					}
					else {
						onInitializedRequiredDatabase(databaseName, () => {
							callback(null, client);
						});
					}
				}
			});
		}
		else {
			onInitializedRequiredDatabase(databaseName, () => {
				callback(null, client);
			});
		}
	});
}

function onInitializedRequiredDatabase(databaseName, callback) {
	requiredDatabases.delete(databaseName);
	if (requiredDatabases.size === 0) {
		callback();
	}
}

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
					callback(new Error(`Unable to update security object for database '${databaseName}'.`), null);
				}
				else {
					callback(null, null);
				}
			});
		}
	});
};

exports.testDatabase = function (databaseName, callback) {
	getSecurityObject(databaseName, error => {
		if (error) {
			callback(new Error(`Unable to access database '${databaseName}'.`), null);
		}
		else {
			callback(null, exports.getDatabase(databaseName));
		}
	});
};

function getSecurityObject(databaseName, callback) {
	exports.getDatabase(databaseName).get(SECURITY_OBJECT_DOC_NAME, (error, securityObject) => {
		if (error) {
			callback(new Error(`Unable to get security object for database '${databaseName}'.`), null);
		}
		else {
			callback(null, securityObject);
		}
	});
}

exports.getDatabase = function (databaseName) {
	return client.use(databaseName);
};

exports.createDatabase = function (databaseName, callback) {
	client.db.create(databaseName, error => {
		if (error) {
			callback(new Error(`Unable to create database '${databaseName}'.`), null);
		}
		else {
			exports.addDatabaseMember(databaseName, error => {
				if (error) {
					callback(new Error(`Unable to add member to database '${databaseName}'.`), null);
				}
				else {
					callback(null, exports.getDatabase(databaseName));
				}
			});
		}
	});
};

exports.deleteDatabase = function (databaseName, callback) {
	client.db.destroy(databaseName, error => {
		if (error) {
			callback(new Error(`Unable to delete database '${databaseName}'.`), null);
		}
		else {
			callback(null, null);
		}
	});
};

exports.getAllDocuments = function (databaseName, callback) {
	exports.getDatabase(databaseName).list({ include_docs: true }, (error, body) => {	// eslint-disable-line camelcase
		if (error) {
			callback(null, []);
		}
		else {
			callback(null, body.rows.map(row => row.doc));
		}
	});
};
