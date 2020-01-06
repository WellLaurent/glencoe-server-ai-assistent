const postgresql = require("pg");
const Table = require("./Table.js");
const Column = require("./Column.js");
const InsertOrUpdate = {
	insert: 1,
	update: 2
};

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

function executeQuery(statement, values, needsResult = true, callback) {
	initClient.query(statement, values, (err, res) => {
		if (err) {
			callback(new Error("Unable to execute SQL-Statement: " + statement + " with Values: " + values), null);
		}
		else if (needsResult) {
			callback(null, res.rows);
		}
		else {
			callback(null);
		}
	});
}

function checkIfInsertOrUpdate(statement, values, callback) {
	initClient.query(statement, values, (err, res) => {
		if (err) {
			callback(new Error("Unable to decide if update or insert"), null);
		}
		else if (res.rowCount === 0) {
			callback(null, InsertOrUpdate.insert);
		}
		else {
			callback(null, InsertOrUpdate.update);
		}
	});
}

function insertUser(user, callback) {
	const statement = "Insert Into Users (AuthProvider, EMail, Password, LastRequest, ResetCode, Activated, ActivationCode, FirstSignIn, LastSignIn) Values($1, $2, $3, $4, $5, $6, $7, $8, $9)";
	const values = [user.authenticationProvider, user.email, user.password, user.lastResetRequest, user.resetCode, user.activated, user.activationCode, user.firstSignIn, user.lastSignIn];

	executeQuery(statement, values, false, (err) => {
		if (err) {
			callback(new Error("Unable to insert User: " + err.message), null);
		}
		else {
			callback(null);
		}
	});
}

function updateUser(user, callback) {
	const statement = "Update Users Set AuthProvider = $1, EMail = $2, Password = $3, LastRequest = $4, ResetCode = $5, Activated = $6, ActivationCode = $7, FirstSignIn = $8, LastSignIn = $9 Where ID = $10";
	const values = [user.authenticationProvider, user.email, user.password, user.lastResetRequest, user.resetCode, user.activated, user.activationCode, user.firstSignIn, user.lastSignIn, user._id];

	executeQuery(statement, values, false, (err) => {
		if (err) {
			callback(new Error("Unable to update User: " + err.message), null);
		}
		else {
			callback(null);
		}
	});
}

exports.storeUser = function (user, callback) {
	const statement = "Select * From Users Where ID = $1";
	const values = [user._id];

	checkIfInsertOrUpdate(statement, values, (err, res) => {
		if (err) {
			callback(new Error("Unable to store User " + err.message), null);
		}
		else if (res === InsertOrUpdate.insert) {
			insertUser(user, callback);
		}
		else {
			updateUser(user, callback);
		}
	});
};

exports.restoreUser = function (id, callback) {
	const statement = "Select * From Users Where ID = $1";
	const values = [id];

	executeQuery(statement, values, (err, res) => {
		if (err) {
			callback(new Error("Unable to select User " + err.message), null);
		}
		else {
			callback(null, res);
		}
	});
};

exports.deleteUser = function (aID, callback) {
	const statement = "Delete From Users Where ID = $1";
	const values = [aID];

	executeQuery(statement, values, false, (err) => {
		if (err) {
			callback(new Error("Unable to delete User " + err.message), null);
		}
		else {
			callback(null);
		}
	});
};

exports.deleteFeatureModel = function (aID, callback) {
	const statement = "Delete From Models Where ID = $1";
	const values = [aID];

	executeQuery(statement, values, false, (err) => {
		if (err) {
			callback(new Error("Unable to delete Model " + err.message), null);
		}
		else {
			callback(null);
		}
	});
};

exports.deleteAllFeatureModels = function (userID, callback) {
	const statement = "Delete From Models Where UserID = $1";
	const values = [userID];

	executeQuery(statement, values, false, (err) => {
		if (err) {
			callback(new Error("Unable to delete Models " + err.message), null);
		}
		else {
			callback(null);
		}
	});
};

function insertFeatureModel(featureModel, callback) {
	const statement = "Insert into Models Values ($1, $2)";
	const values = [featureModel._id, featureModel.gfm];

	executeQuery(statement, values, false, (err) => {
		if (err) {
			callback(new Error("Unable to insert Model " + err.message), null);
		}
		else {
			callback(null);
		}
	});
}

function updateFeatureModel(featureModel, callback) {
	const statement = "Update Models Set Model = $1 Where ID = $2";
	const values = [featureModel.gfm, featureModel._id];

	executeQuery(statement, values, false, (err) => {
		if (err) {
			callback(new Error("Unable to update Model " + err.message), null);
		}
		else {
			callback(null);
		}
	});
}

exports.storeFeatureModel = function (featureModel, callback) {
	const statement = "Select * From Models Where ID = $1";
	const values = [featureModel._id];

	checkIfInsertOrUpdate(statement, values, (err, res) => {
		if (err) {
			callback(new Error("Unable to store FeatureModel"), null);
		}
		else if (res === InsertOrUpdate.insert) {
			insertFeatureModel(featureModel, callback);
		}
		else {
			updateFeatureModel(featureModel, callback);
		}
	});
};

exports.restoreFeatureModel = function (featureModel, callback) {
	const statement = "Select * From Models Where ID = $1";
	const values = [featureModel._id];

	executeQuery(statement, values, (err, res) => {
		if (err) {
			callback(new Error("Unable to select FeatureModel: " + err.message), null);
		}
		else {
			callback(null, res);
		}
	});
};

exports.getAllFeatureModels = function (userID, callback) {
	const statement = "Select * From Models Where UserID = $1";
	const values = [userID];

	executeQuery(statement, values, (err, res) => {
		if (err) {
			callback(new Error("Unable to select all FeatureModels: " + err.message), null);
		}
		else {
			callback(null, res);
		}
	});
};
