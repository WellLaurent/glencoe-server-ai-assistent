const postgresql = require("pg");

let connectionString = null;
let databaseName = "glencoe";
let testDatabaseClient = null;
let initClient = null;

exports.init = function (connection, callback) {
	connectionString = (`postgresql://${connection.username}:${connection.password}@${connection.host}:${connection.port}/postgres`);
	console.log(connectionString);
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
					createTables(error => {
						if (error) {
							callback(error, null);
						}
						else {
							callback(null, null);
						}
					});
				}
			});
		}
	});
};

function testDatabase(client, callback) {
	client.query("SELECT datname FROM pg_catalog.pg_database WHERE lower(datname) = lower('" + databaseName + "')", (error, result) => {
		console.log(result);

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

function createTables(callback) {
	createTableUsers(error => {
		if (error) {
			callback(error, null);
		}
		else {
			createTableModels(error => {
				if (error) {
					callback(error, null);
				}
				else {
					callback(null);
				}
			});
		}
	});
}

function createTableUsers(callback) {
	initClient.query("CREATE TABLE IF NOT EXISTS Users ("
		+ " ID SERIAL PRIMARY KEY,"
		+ " Email varchar(255) NOT NULL,"
		+ " Password varchar(255) NOT NULL,"
		+ " FirstSignIn timestamp DEFAULT NOW(),"
		+ " LastSignIn timestamp,"
		+ " Activated BOOLEAN DEFAULT TRUE NOT NULL,"
		+ " ActivationCode varchar(255) Not NULL)", error => {
		if (error) {
			callback(new Error("Unable to create Table Users " + error.message), null);
		}
		else {
			callback(null);
		}
	});
}

function createTableModels(callback) {
	initClient.query("CREATE TABLE IF NOT EXISTS Models ("
		+ " ID SERIAL PRIMARY KEY,"
		+ " UserID integer REFERENCES Users(ID),"
		+ " Model JSON NOT NULL)", error => {
		if (error) {
			callback(new Error("Unable to create Table Models "), null);
		}
		else {
			callback(null);
		}
	});
}
