const pg = require("pg");

const Table = require("./Table").Table;
const StatementType = require("./Table").StatementType;
const Column = require("./Column");

const DB_NAME = "glencoe";

let client = null;
let userTable = null;
let modelTable = null;

let requiredTables = [
	new Table("Users", new Set([
		new Column("ID", "SERIAL", "PRIMARY KEY"),
		new Column("_id", "varchar(255)", "", "", "Unique Not NULL"),
		new Column("authenticationProvider", "varchar(255)", "", "", "Not NULL"),
		new Column("EMail", "varchar(255)", "", "", "Not NULL"),
		new Column("Password", "varchar(255)"),
		new Column("LastResetRequest", "varchar(255)"),
		new Column("ResetCode", "varchar(255)"),
		new Column("Activated", "Boolean", "", "", "Not NULL"),
		new Column("ActivationCode", "varchar(255)"),
		new Column("FirstSignIn", "timestamp"),
		new Column("LastSignIn", "timestamp"),
		new Column("Settings", "JSON")
	])),
	new Table("Models", new Set([
		new Column("ID", "SERIAL", "PRIMARY KEY"),
		new Column("_id", "varchar(255)", "", "", "Unique Not NULL"),
		new Column("UserID", "integer", "", "REFERENCES Users(ID) Not NULL"),
		new Column("gfm", "JSON", "", "", "Not NULL")
	]))
];

/* init */

exports.init = function (connection, callback) {
	testDatabase(error => {
		if (error) {
			callback(error, null);
		}
		else {
			connectToDatabase(connection, error => {
				if (error) {
					callback(error, null);
				}
				else {
					createTables(new Set(requiredTables), error => {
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
	});
};

function testDatabase(callback) {
	let testClient = createClient("postgres");
	testClient.connect();

	testClient.query(`SELECT datname FROM pg_catalog.pg_database WHERE lower(datname) = lower('${DB_NAME}')`, (error, result) => {
		if (error) {
			initClient.end();
			callback(error, null);
		}
		else if (result.rowCount === 0) {
			testClient.query("CREATE DATABASE " + DB_NAME, error => {
				initClient.end();
				if (error) {
					callback(new Error("Unable to create database " + DB_NAME), null);
				}
				else {
					callback(null, testClient);
				}
			});
		}
		else {
			callback(null, testClient);
		}
	});
}

function connectToDatabase(connection, callback) {
	client = createClient();
	client.connect(error => {
		if (error) {
			callback(new Error("Unable to connect to Glencoe-Database "), null);
		}
		else {
			callback(null);
		}
	});
}

function createClient(dbName = DB_NAME) {
	return new pg.Client(`postgresl://${connection.username}:${connection.password}@${connection.host}:${connection.port}/${dbName}`);
}

async function createTables(requiredTables, callback) {
	for (let table of requiredTables) {
		try {
			await client.query(table.generateSQLStatement(StatementType.create, null));
		}
		catch (err) {
			callback(new Error("Unable to create Tabel " + table.getTableName + " " + err.stack), null);
		}
	}

	callback(null);
}

function executeQuery(statement, values, needsResult, callback) {
	client.query(statement, values, (err, res) => {
		if (err) {
			callback(new Error("Unable to execute SQL-Statement: " + statement + " with Values: " + values), null);
		}
		else if (needsResult) {
			callback(null, res);
		}
		else {
			callback(null);
		}
	});
}

function checkIfInsertOrUpdate(statement, values, callback) {
	client.query(statement, values, (err, res) => {
		if (err) {
			callback(new Error("Unable to decide if update or insert"), null);
		}
		else if (res.rowCount === 0) {
			callback(null, StatementType.insert);
		}
		else {
			callback(null, StatementType.update);
		}
	});
}

function parseRowsToJSON(rows) {
	let jsonText = "";

	for (let row of rows) {
		jsonText += JSON.stringify(row);
	}

	return JSON.parse(jsonText);
}

function insertUser(user, callback) {
	const columnsWithValues = new Map([["_id", user._id], ["authenticationProvider", user.authenticationProvider], ["EMail", user.email], ["Password", user.password], ["LastResetRequest", user.lastResetRequest], ["ResetCode", user.resetCode], ["Activated", user.activated], ["ActivationCode", user.activationCode], ["FirstSignIn", user.firstSignIn], ["LastSignIn", user.lastSignIn], ["Settings", user.settings]]);
	const statementWithValues = userTable.generateSQLStatement(StatementType.insert, null, columnsWithValues, null, "");
	const statement = statementWithValues.keys().next().value;
	const values = statementWithValues.values().next().value;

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
	const columnsWithValues = new Map([["authenticationProvider", user.authenticationProvider], ["EMail", user.email], ["Password", user.password], ["LastResetRequest", user.lastResetRequest], ["ResetCode", user.resetCode], ["Activated", user.activated], ["ActivationCode", user.activationCode], ["FirstSignIn", user.firstSignIn], ["LastSignIn", user.lastSignIn], ["Settings", user.settings]]);
	const whereValues = new Map([["_id", user._id]]);
	const statementWithValues = userTable.generateSQLStatement(StatementType.update, null, columnsWithValues, whereValues, "");
	const statement = statementWithValues.keys().next().value;
	const values = statementWithValues.values().next().value;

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
	const whereValues = new Map([["_id", user._id]]);
	const statementWithValues = userTable.generateSQLStatement(StatementType.select, "*", null, whereValues, "");
	const statement = statementWithValues.keys().next().value;
	const values = statementWithValues.values().next().value;

	checkIfInsertOrUpdate(statement, values, (err, res) => {
		if (err) {
			callback(new Error("Unable to store User " + err.message), null);
		}
		else if (res === StatementType.insert) {
			insertUser(user, callback);
		}
		else {
			updateUser(user, callback);
		}
	});
};

exports.restoreUser = function (id, callback) {
	const whereValues = new Map([["_id", id]]);
	const statementWithValues = userTable.generateSQLStatement(StatementType.select, "*", null, whereValues, "");
	const statement = statementWithValues.keys().next().value;
	const values = statementWithValues.values().next().value;

	executeQuery(statement, values, true, (err, res) => {
		if (err) {
			callback(new Error("Unable to select User " + err.message), null);
		}
		else if (res.rowCount === 0) { // User.create() erwartet einen Fehler, wenn der User noch nicht existiert.
			callback(new Error("Unable to select User, User doesn't exists."), null);
		}
		else {
			callback(null, parseRowsToJSON(res.rows));
		}
	});
};

exports.deleteUser = function (aID, callback) {
	const whereValues = new Map([["_id", aID]]);
	const statementWithValues = userTable.generateSQLStatement(StatementType.delete, null, null, whereValues, "");
	const statement = statementWithValues.keys().next().value;
	const values = statementWithValues.values().next().value;

	executeQuery(statement, values, false, (err) => {
		if (err) {
			callback(new Error("Unable to delete User " + err.message), null);
		}
		else {
			callback(null);
		}
	});
};

exports.deleteFeatureModel = function (userId, fetureModel,dcallback) {
	const whereValues = new Map([["_id", featureModelId]]);
	const statementWithValues = modelTable.generateSQLStatement(StatementType.delete, null, null, whereValues, "");
	const statement = statementWithValues.keys().next().value;
	const values = statementWithValues.values().next().value;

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
	const subSelectValues = new Map([["_id", userID]]);
	const subSelectWithValues = userTable.generateSQLStatement(StatementType.select, "ID", null, subSelectValues, "");
	const subSelect = subSelectWithValues.keys().next().value;
	const values = subSelectWithValues.values().next().value;
	const statement = modelTable.generateSQLStatement(StatementType.delete, null, null, null, " Where UserID = (" + subSelect + ")");

	executeQuery(statement, values, false, (err) => {
		if (err) {
			callback(new Error("Unable to delete Models " + err.message), null);
		}
		else {
			callback(null);
		}
	});
};

function selectPKFromUser(aID, callback) {
	const whereValues = new Map([["_id", aID]]);
	const statementWithValues = userTable.generateSQLStatement(StatementType.select, "ID", null, whereValues, "");
	const statement = statementWithValues.keys().next().value;
	const values = statementWithValues.values().next().value;

	executeQuery(statement, values, true, (err, res) => {
		if (err) {
			callback(new Error("Unable to select PrimaryKey from User " + err.message), null);
		}
		else {
			callback(null, res.rows[0].id);
		}
	});
}

function insertFeatureModel(featureModel, callback) {
	selectPKFromUser(featureModel.userId, (err, id) => {
		if (err) {
			callback(err, null);
		}
		else {
			const columnsWithValues = new Map([["_id", featureModel._id], ["UserID", id], ["gfm", JSON.stringify(featureModel.gfm)]]);
			const statementWithValues = modelTable.generateSQLStatement(StatementType.insert, null, columnsWithValues, null, "");
			const statement = statementWithValues.keys().next().value;
			const values = statementWithValues.values().next().value;

			executeQuery(statement, values, false, (err) => {
				if (err) {
					callback(new Error("Unable to insert Model " + err.message), null);
				}
				else {
					callback(null);
				}
			});
		}
	});
}

function updateFeatureModel(featureModel, callback) {
	const columnsWithValues = new Map([["gfm", featureModel.gfm]]);
	const whereValues = new Map([["_id", featureModel._id]]);
	const statementWithValues = modelTable.generateSQLStatement(StatementType.update, null, columnsWithValues, whereValues, "");
	const statement = statementWithValues.keys().next().value;
	const values = statementWithValues.values().next().value;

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
	const whereValues = new Map([["_id", featureModel._id]]);
	const statementWithValues = modelTable.generateSQLStatement(StatementType.select, "*", null, whereValues, "");
	const statement = statementWithValues.keys().next().value;
	const values = statementWithValues.values().next().value;

	checkIfInsertOrUpdate(statement, values, (err, res) => {
		if (err) {
			callback(new Error("Unable to store FeatureModel"), null);
		}
		else if (res === StatementType.insert) {
			insertFeatureModel(featureModel, callback);
		}
		else {
			updateFeatureModel(featureModel, callback);
		}
	});
};

exports.restoreFeatureModel = function (userId, featureModelID, callback) {
	const whereValues = new Map([["_id", featureModelID]]);
	const statementWithValues = modelTable.generateSQLStatement(StatementType.select, "*", null, whereValues, "");
	const statement = statementWithValues.keys().next().value;
	const values = statementWithValues.values().next().value;

	executeQuery(statement, values, true, (err, res) => {
		if (err) {
			callback(new Error("Unable to select FeatureModel: " + err.message), null);
		}
		else if (res.rowCount === 0) {
			callback(null, JSON.stringify(res.rows));
		}
		else {
			callback(null, parseRowsToJSON(res.rows));
		}
	});
};

exports.restoreAllFeatureModels = function (userID, callback) {
	const subSelectValues = new Map([["_id", userID]]);
	const subSelectWithValues = userTable.generateSQLStatement(StatementType.select, "ID", null, subSelectValues, "");
	const subSelect = subSelectWithValues.keys().next().value;
	const values = subSelectWithValues.values().next().value;
	const statement = modelTable.generateSQLStatement(StatementType.select, "*", null, null, " Where UserID = (" + subSelect + ")");

	executeQuery(statement, values, true, (err, res) => {
		if (err) {
			callback(new Error("Unable to select all FeatureModels: " + err.message), null);
		}
		else if (res.rowCount === 0) {
			callback(null, JSON.stringify(res.rows));
		}
		else {
			callback(null, JSON.parse(JSON.stringify(res.rows)));
		}
	});
};

/* Common */


