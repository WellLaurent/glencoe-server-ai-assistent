const postgresql = require("pg");
const Table = require("./Table.js");
const Column = require("./Column.js");

let requiredTables = new Set([getRequiredUserTable(), getRequiredFeatureModelTable()]);
let connectionString = null;
let databaseName = "glencoe";
let testDatabaseClient = null;
let initClient = null;

exports.init = function (connection, callback) {
	connectionString = (`postgresql://${connection.username}:${connection.password}@${connection.host}:${connection.port}/postgres`);
	testDatabaseClient = new postgresql.Client(connectionString);
	testDatabaseClient.connect();
	testDatabase(testDatabaseClient, error => {
		if (error) {
			testDatabaseClient.end();
			callback(error, null);
		}
		else {
			testDatabaseClient.end();
			connectToDatabase(connection, error => {
				if (error) {
					callback(error, null);
				}
				else {
					createTables(requiredTables, error => {
						if (error) {
							callback(error, null);
						}
						else {
							console.log("Callback Init Postgresql");
							callback(null);
						}
					});
				}
			});
		}
	});
};

function testDatabase(client, callback) {
	client.query("SELECT datname FROM pg_catalog.pg_database WHERE lower(datname) = lower('" + databaseName + "')", (error, result) => {
		if (error) {
			callback(error, null);
		}
		else if (result.rowCount === 0) {
			client.query("CREATE DATABASE " + databaseName, error => {
				if (error) {
					callback(new Error("Unable to create Glencoe-Database " + databaseName), null);
				}
				else {
					callback(null, client);
				}
			});
		}
		else {
			callback(null, client);
		}
	});
}

function connectToDatabase(connection, callback) {
	connectionString = (`postgresl://${connection.username}:${connection.password}@${connection.host}:${connection.port}/` + databaseName);
	initClient = new postgresql.Client(connectionString);
	initClient.connect(error => {
		if (error) {
			callback(new Error("Unable to connect to Glencoe-Database "), null);
		}
		else {
			callback(null);
		}
	});
}

async function createTables(requiredTables, callback) {
	for (let table of requiredTables) {
		try {
			await initClient.query(table.tableSQL);
		}
		catch (err) {
			callback(new Error("Unable to create Tabel " + table.getTableName + " " + err.stack), null);
		}
	}

	console.log("Callback Create Tabels");
	callback(null);
}

function getRequiredUserTable() {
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
}

function getRequiredFeatureModelTable() {
	let columnPK = new Column("ID", "SERIAL", "PRIMARY KEY");
	let columnUserID = new Column("UserID", "integer", "", "REFERENCES Users(ID)");
	let columnModel = new Column("Model", "JSON", "", "", "Not NULL");
	return new Table("Models", new Set([columnPK, columnUserID, columnModel]));
}
