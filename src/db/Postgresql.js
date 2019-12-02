const postgresql = require("pg");

let connectionString = null;
let databaseName = "glencoe";
let testDatabaseClient = null;
let initClient = null;

exports.init = function (connection, requiredTables, callback) {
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
