const Event = require("glencoe-lib").Event;
const nano = require("nano");

const User = require("./User");

let client = null;

exports.init = function (connectionFile) {
	client = nano(`${connectionFile.protocol}://${connectionFile.username}:${connectionFile.password}@${connectionFile.host}:${connectionFile.port}`);

	client.use(User.DB_NAME).get("_security", error => {
		if (error) {
			Event.emit(exports.INIT_ERROR, new Error(`Unable to retrieve database '${User.DB_NAME}'.`));
		}
		else {
			Event.emit(exports.INIT_SUCCESS);
		}
	});
};

exports.getDatabase = function (databaseName) {
	if (!client) {
		throw new Error("CouchDB client not set.");
	}
	if (!databaseName) {
		throw new Error("Argument 'databaseName' missing.");
	}

	return client.use(databaseName);
};

exports.INIT_ERROR = "GLENCOE_SERVER_COUCHDB_INIT_ERROR";
exports.INIT_SUCCESS = "GLENCOE_SERVER_COUCHDB_INIT_SUCCESS";
