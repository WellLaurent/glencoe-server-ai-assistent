const nano = require("nano");

const FeatureModel = require("./FeatureModel");
const User = require("./User");

let requiredDatabases = new Set([User.DB_NAME, FeatureModel.DB_NAME]);

let client = null;

exports.init = function (connectionFile, callback) {
	client = nano(`${connectionFile.protocol}://${connectionFile.username}:${connectionFile.password}@${connectionFile.host}:${connectionFile.port}`);

	for (let databaseName of requiredDatabases) {
		testDatabase(databaseName, callback);
	}
};

function testDatabase(databaseName, callback) {
	client.use(databaseName).get("_security", error => {
		if (error) {
			callback(new Error(`Unable to retrieve database '${databaseName}'.`), null);
		}
		else {
			requiredDatabases.delete(databaseName);
			if (requiredDatabases.size === 0) {
				callback(null, client);
			}
		}
	});
}

exports.getDatabase = function (databaseName) {
	if (!client) {
		throw new Error("CouchDB client not set.");
	}
	if (!databaseName) {
		throw new Error("Argument 'databaseName' missing.");
	}

	return client.use(databaseName);
};
