const CouchDB = require("./CouchDB");
const Postgresql = require("./Postgresql");

exports.initCouchDB = function (connection, requiredDatabaseNames, callback) {
	CouchDB.init(connection, requiredDatabaseNames, error => {
		if (error) {
			callback(new Error("Unable to initalize CouchDB: " + error.message), null);
		}
		else {
			callback(null);
		}
	});
};

exports.initPostgresSQL = function (connection, callback) {
	Postgresql.init(connection, error => {
		if (error) {
			callback(new Error("Unable to initalize PostgreSQL: " + error.message), null);
		}
		else {
			callback(null);
		}
	});
};
