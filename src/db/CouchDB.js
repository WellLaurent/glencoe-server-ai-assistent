const nano = require("nano");

const User = require("./dao/User");

let client = null;

exports.init = function (connectionFile, callback) {
	client = nano(`${connectionFile.protocol}://${connectionFile.username}:${connectionFile.password}@${connectionFile.host}:${connectionFile.port}`);

	exports.testDatabase(User.DB_NAME, error => {
		if (error) {
			callback(error, null);
		}
		else {
			callback(null, client);
		}
	});
};

exports.testDatabase = function (databaseName, callback) {
	exports.getDatabase(databaseName).get("_security", error => {
		if (error) {
			callback(new Error(`Unable to retrieve database '${databaseName}'.`), null);
		}
		else {
			callback(null, exports.getDatabase(databaseName));
		}
	});
};

exports.getDatabase = function (databaseName) {
	if (!databaseName) {
		throw new Error("Argument 'databaseName' missing.");
	}

	testClient();

	return client.use(databaseName);
};

function testClient() {
	if (!client) {
		throw new Error("CouchDB client not initialized.");
	}
}

exports.getOrCreateDatabase = function (databaseName, callback) {
	exports.testDatabase(databaseName, (error, database) => {
		if (error) {
			exports.createDatabase(databaseName, callback);
		}
		else {
			callback(null, database);
		}
	});
};

exports.createDatabase = function (databaseName, callback) {
	if (!databaseName) {
		throw new Error("Argument 'databaseName' missing.");
	}

	testClient();

	client.db.create(databaseName, error => {
		if (error) {
			callback(error, null);
		}
		else {
			callback(null, exports.getDatabase(databaseName));
		}
	});
};

exports.deleteDatabase = function (databaseName, callback) {
	testClient();

	client.db.destroy(databaseName, error => {
		if (error) {
			callback(new Error(`Unable to delete database '${databaseName}'.`), null);
		}
		else {
			callback(null, null);
		}
	});
};
