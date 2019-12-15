const CouchDB = require("./CouchDB");
const Postgresql = require("./Postgresql");

exports.initDatabase = function (connection, isCouchDB, callback) {
	if (isCouchDB) {
		CouchDB.init(connection, error => {
			if (error) {
				callback(new Error("Unable to initalize CouchDB: " + error.message), null);
			}
			else {
				callback(null);
			}
		});
	}
	else {
		Postgresql.init(connection, error => {
			if (error) {
				callback(new Error("Unable to initalize PostgreSQL: " + error.message), null);
			}
			else {
				callback(null);
			}
		});
	}
};
