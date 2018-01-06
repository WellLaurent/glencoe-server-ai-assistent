const nano = require("nano");

const User = require("./dao/User");

let requiredDatabases = new Set([User.DB_NAME]);	// TODO: compaction

let client = null;

exports.init = function (connectionFile, requiredDatabaseNames, callback) {
	for (let requiredDatabaseName of requiredDatabaseNames) {
		requiredDatabases.add(requiredDatabaseName);
	}

	client = nano(`${connectionFile.protocol}://${connectionFile.username}:${connectionFile.password}@${connectionFile.host}:${connectionFile.port}`);

	for (let databaseName of requiredDatabases) {
		testRequiredDatabase(databaseName, callback);
	}
};

function testRequiredDatabase(databaseName, callback) {
	exports.testDatabase(databaseName, error => {
		if (error) {
			callback(error, null);
		}
		else {
			requiredDatabases.delete(databaseName);
			if (requiredDatabases.size === 0) {
				callback(null, client);
			}
		}
	});
}

exports.testDatabase = function (databaseName, callback) {
	exports.getDatabase(databaseName).get("_security", error => {
		if (error) {
			callback(new Error(`Unable to access database '${databaseName}'.`), null);
		}
		else {
			callback(null, exports.getDatabase(databaseName));
		}
	});
};

exports.getDatabase = function (databaseName) {
	return client.use(databaseName);
};

exports.createDatabase = function (databaseName, callback) {
	client.db.create(databaseName, error => {
		if (error) {
			callback(new Error(`Unable to create database '${databaseName}'.`), null);
		}
		else {
			callback(null, exports.getDatabase(databaseName));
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
