const CouchDB = require("./CouchDB");
const Postgresql = require("./Postgresql");
const Table = require("./Table.js");
const Column = require("./Column.js");

exports.initDatabase = function (connection, requiredDatabasesOrTables, couchDB, callback) {
	console.log("Init DB");
	if (couchDB) {
		CouchDB.init(connection, requiredDatabasesOrTables, error => {
			if (error) {
				callback(new Error("Unable to initalize CouchDB: " + error.message), null);
			}
			else {
				console.log("Callback Couch");
				callback(null);
			}
		});
	}
	else {
		Postgresql.init(connection, requiredDatabasesOrTables, error => {
			if (error) {
				callback(new Error("Unable to initalize PostgreSQL: " + error.message), null);
			}
			else {
				console.log("Callback Post");
				callback(null);
			}
		});
	}
};

exports.getRequiredUserTable = function () {
	let columnPK = new Column("ID", "SERIAL", "PRIMARY KEY");
	let columnAuthenticationProvider = new Column("AuthProvider", "varchar(255)", "", "", "Not NULL");
	let columnAuthenticationID = new Column("AuthID", "varchar(255)", "", "", "Not NULL");
	let columnEMail = new Column("EMail", "varchar(255)", "", "", "Not NULL");
	let columnPassword = new Column("Password", "varchar(255)", "", "", "Not NULL");
	let columnLastRequest = new Column("LastRequest", "varchar(255)");
	let columnResetCode = new Column("ResetCode", "varchar(255)", "", "", "Not NULL");
	let columnActivated = new Column("Activated", "Boolean", "", "", "Default True Not NULL");
	let columnActivationCode = new Column("ActivationCode", "varchar(255)", "", "", "Not NULL");
	let columnFirstSignIn = new Column("FirstSignIn", "timestamp", "", "", "Default Now()");
	let columnLastSignIn = new Column("LastSignIn", "timestamp");
	let columns = new Set([columnPK, columnAuthenticationProvider, columnAuthenticationID, columnEMail, columnPassword, columnLastRequest, columnResetCode, columnActivated, columnActivationCode, columnFirstSignIn, columnLastSignIn]);
	return new Table("Users", columns);
};

exports.getRequiredFeatureModelTable = function () {
	let columnPK = new Column("ID", "SERIAL", "PRIMARY KEY");
	let columnUserID = new Column("UserID", "integer", "", "REFERENCES Users(ID)");
	let columnModel = new Column("Model", "JSON", "", "", "Not NULL");
	return new Table("Models", new Set([columnPK, columnUserID, columnModel]));
};
