const pg = require("pg");

const Column = require("./Column");
const Table = require("./Table");

const DATABASE_NAME = "glencoe";

const TABLES = [
	new Table("Users", [
		new Column("ID", "serial", true),
		new Column("_id", "text", false, null, "UNIQUE NOT NULL"),
		new Column("authenticationProvider", "text", false, null, "NOT NULL"),
		new Column("email", "text", false, null, "NOT NULL"),
		new Column("password", "text"),
		new Column("lastResetRequest", "timestamp"),
		new Column("resetCode", "text"),
		new Column("activated", "boolean", false, null, "NOT NULL"),
		new Column("activationCode", "text"),
		new Column("firstSignIn", "timestamp"),
		new Column("lastSignIn", "timestamp"),
		new Column("settings", "json")
	]),
	new Table("Models", [
		new Column("ID", "serial", true),
		new Column("_id", "text", false, null, "UNIQUE NOT NULL"),
		new Column("userId", "integer", false, "REFERENCES Users(ID) NOT NULL"),
		new Column("gfm", "json", false, null, "NOT NULL")
	])
];

let client = null;
let userTable = null;
let modelTable = null;

/* Setup */

exports.setup = function (connection, callback) {
	createDatabase(connection, error => {
		if (error) {
			callback(error, null);
		}
		else {
			connect(connection, DATABASE_NAME, (error, connectedClient) => {
				if (error) {
					callback(error, null);
				}
				else {
					client = connectedClient;
					createTables(callback);
				}
			});
		}
	});
};

function createDatabase(connection, callback) {
	connect(connection, "postgres", (error, connectedClient) => {
		if (error) {
			callback(error, null);
		}
		else {
			connectedClient.query(`SELECT datname FROM pg_catalog.pg_database WHERE lower(datname) = lower('${DATABASE_NAME}')`, (error, result) => {
				if (error) {
					connectedClient.end();
					callback(new Error(`Unable to create database: ${error.message}`), null);
				}
				else if (result.rowCount === 0) {
					connectedClient.query(`CREATE DATABASE ${DATABASE_NAME}`, error => {
						connectedClient.end();
						if (error) {
							callback(new Error(`Unable to create database '${DATABASE_NAME}': ${error.message}`), null);
						}
						else {
							callback(null, null);
						}
					});
				}
				else {
					callback(null, null);
				}
			});
		}
	});
}

function connect(connection, databaseName, callback) {
	let client = new pg.Client(`postgresl://${connection.username}:${connection.password}@${connection.host}:${connection.port}/${databaseName}`);

	client.connect(error => {
		if (error) {
			callback(new Error(`Unable to connect: ${error.message}`), null);
		}
		else {
			callback(null, client);
		}
	});
}

async function createTables(callback) {
	for (let table of TABLES) {
		try {
			await client.query(table.createSQL(Table.CREATE, null));
		}
		catch (error) {
			callback(new Error(`Unable to create table '${table.name}'`), null);
		}
	}

	callback(null, null);
}

/* User */

/* FeatureModel */

exports.storeFeatureModel = function (featureModel, callback) {
	let statementWithValues = modelTable.createSQL(Table.SELECT, "*", null, new Map([["_id", featureModel._id]]), "");
	let statement = statementWithValues.keys().next().value;
	let values = statementWithValues.values().next().value;

	testRowExistence(statement, values, (error, type) => {
		if (error) {
			callback(error, null);
		}
		else if (type === Table.INSERT) {
			insertFeatureModel(featureModel, callback);
		}
		else {
			updateFeatureModel(featureModel, callback);
		}
	});
};

function insertFeatureModel(featureModel, callback) {
	selectPKFromUser(featureModel.userId, (error, id) => {
		if (error) {
			callback(error, null);
		}
		else {
			let columnsWithValues = new Map([["_id", featureModel._id], ["UserID", id], ["gfm", JSON.stringify(featureModel.gfm)]]);
			let statementWithValues = modelTable.createSQL(Table.INSERT, null, columnsWithValues, null, "");
			let statement = statementWithValues.keys().next().value;
			let values = statementWithValues.values().next().value;

			client.query(statement, values, error => {
				if (error) {
					callback(new Error("Unable to insert Model " + error.message), null);
				}
				else {
					callback(null);
				}
			});
		}
	});
}

function updateFeatureModel(featureModel, callback) {
	let columnsWithValues = new Map([["gfm", featureModel.gfm]]);
	let whereValues = new Map([["_id", featureModel._id]]);
	let statementWithValues = modelTable.createSQL(Table.UPDATE, null, columnsWithValues, whereValues, "");
	let statement = statementWithValues.keys().next().value;
	let values = statementWithValues.values().next().value;

	client.query(statement, values, callback);
}

/* Common */

function testRowExistence(statement, values, callback) {
	client.query(statement, values, (error, result) => {
		if (error) {
			callback(new Error(`Unable to test row existence:; ${error.message}`), null);
		}
		else if (result.rowCount === 0) {
			callback(null, Table.INSERT);
		}
		else {
			callback(null, Table.UPDATE);
		}
	});
}

/* TODO */



function parseRowsToJSON(rows) {
	let jsonText = "";

	for (let row of rows) {
		jsonText += JSON.stringify(row);
	}

	return JSON.parse(jsonText);
}

function insertUser(user, callback) {
	let columnsWithValues = new Map([["_id", user._id], ["authenticationProvider", user.authenticationProvider], ["EMail", user.email], ["Password", user.password], ["LastResetRequest", user.lastResetRequest], ["ResetCode", user.resetCode], ["Activated", user.activated], ["ActivationCode", user.activationCode], ["FirstSignIn", user.firstSignIn], ["LastSignIn", user.lastSignIn], ["Settings", user.settings]]);
	let statementWithValues = userTable.createSQL(Table.INSERT, null, columnsWithValues, null, "");
	let statement = statementWithValues.keys().next().value;
	let values = statementWithValues.values().next().value;

	client.query(statement, values, error => {
		if (error) {
			callback(new Error("Unable to insert User: " + error.message), null);
		}
		else {
			callback(null);
		}
	});
}

function updateUser(user, callback) {
	let columnsWithValues = new Map([["authenticationProvider", user.authenticationProvider], ["EMail", user.email], ["Password", user.password], ["LastResetRequest", user.lastResetRequest], ["ResetCode", user.resetCode], ["Activated", user.activated], ["ActivationCode", user.activationCode], ["FirstSignIn", user.firstSignIn], ["LastSignIn", user.lastSignIn], ["Settings", user.settings]]);
	let whereValues = new Map([["_id", user._id]]);
	let statementWithValues = userTable.createSQL(Table.UPDATE, null, columnsWithValues, whereValues, "");
	let statement = statementWithValues.keys().next().value;
	let values = statementWithValues.values().next().value;

	client.query(statement, values, error => {
		if (error) {
			callback(new Error("Unable to update User: " + error.message), null);
		}
		else {
			callback(null);
		}
	});
}

exports.deleteFeatureModel = function (userId, fetureModel, dcallback) {
	let whereValues = new Map([["_id", featureModelId]]);
	let statementWithValues = modelTable.createSQL(Table.DELETE, null, null, whereValues, "");
	let statement = statementWithValues.keys().next().value;
	let values = statementWithValues.values().next().value;

	client.query(statement, values, error => {
		if (error) {
			callback(new Error("Unable to delete Model " + error.message), null);
		}
		else {
			callback(null);
		}
	});
};

exports.deleteAllFeatureModels = function (userID, callback) {
	let subSelectValues = new Map([["_id", userID]]);
	let subSelectWithValues = userTable.createSQL(Table.SELECT, "ID", null, subSelectValues, "");
	let subSelect = subSelectWithValues.keys().next().value;
	let values = subSelectWithValues.values().next().value;
	let statement = modelTable.createSQL(Table.DELETE, null, null, null, " Where UserID = (" + subSelect + ")");

	client.query(statement, values, error => {
		if (error) {
			callback(new Error("Unable to delete Models " + error.message), null);
		}
		else {
			callback(null);
		}
	});
};

function selectPKFromUser(aID, callback) {
	let whereValues = new Map([["_id", aID]]);
	let statementWithValues = userTable.createSQL(Table.SELECT, "ID", null, whereValues, "");
	let statement = statementWithValues.keys().next().value;
	let values = statementWithValues.values().next().value;

	client.query(statement, values, (error, result) => {
		if (error) {
			callback(new Error("Unable to select PrimaryKey from User " + error.message), null);
		}
		else {
			callback(null, result.rows[0].id);
		}
	});
}

function insertFeatureModel(featureModel, callback) {
	selectPKFromUser(featureModel.userId, (error, id) => {
		if (error) {
			callback(error, null);
		}
		else {
			let columnsWithValues = new Map([["_id", featureModel._id], ["UserID", id], ["gfm", JSON.stringify(featureModel.gfm)]]);
			let statementWithValues = modelTable.createSQL(Table.INSERT, null, columnsWithValues, null, "");
			let statement = statementWithValues.keys().next().value;
			let values = statementWithValues.values().next().value;

			client.query(statement, values, error => {
				if (error) {
					callback(new Error("Unable to insert Model " + error.message), null);
				}
				else {
					callback(null);
				}
			});
		}
	});
}

function updateFeatureModel(featureModel, callback) {
	let columnsWithValues = new Map([["gfm", featureModel.gfm]]);
	let whereValues = new Map([["_id", featureModel._id]]);
	let statementWithValues = modelTable.createSQL(Table.UPDATE, null, columnsWithValues, whereValues, "");
	let statement = statementWithValues.keys().next().value;
	let values = statementWithValues.values().next().value;

	client.query(statement, values, error => {
		if (error) {
			callback(new Error("Unable to update Model " + error.message), null);
		}
		else {
			callback(null);
		}
	});
}



exports.restoreFeatureModel = function (userId, featureModelID, callback) {
	let whereValues = new Map([["_id", featureModelID]]);
	let statementWithValues = modelTable.createSQL(Table.SELECT, "*", null, whereValues, "");
	let statement = statementWithValues.keys().next().value;
	let values = statementWithValues.values().next().value;

	client.query(statement, values, (error, result) => {
		if (error) {
			callback(new Error("Unable to select FeatureModel: " + error.message), null);
		}
		else if (result.rowCount === 0) {
			callback(null, JSON.stringify(result.rows));
		}
		else {
			callback(null, parseRowsToJSON(result.rows));
		}
	});
};

exports.restoreAllFeatureModels = function (userID, callback) {
	let subSelectValues = new Map([["_id", userID]]);
	let subSelectWithValues = userTable.createSQL(Table.SELECT, "ID", null, subSelectValues, "");
	let subSelect = subSelectWithValues.keys().next().value;
	let values = subSelectWithValues.values().next().value;
	let statement = modelTable.createSQL(Table.SELECT, "*", null, null, " Where UserID = (" + subSelect + ")");

	client.query(statement, values, (error, result) => {
		if (error) {
			callback(new Error("Unable to select all FeatureModels: " + error.message), null);
		}
		else if (result.rowCount === 0) {
			callback(null, JSON.stringify(result.rows));
		}
		else {
			callback(null, JSON.parse(JSON.stringify(result.rows)));
		}
	});
};

exports.createUser = exports.storeUser = function (user, callback) {
	let whereValues = new Map([["_id", user._id]]);
	let statementWithValues = userTable.createSQL(Table.SELECT, "*", null, whereValues, "");
	let statement = statementWithValues.keys().next().value;
	let values = statementWithValues.values().next().value;

	testRowExistence(statement, values, (error, result) => {
		if (error) {
			callback(new Error("Unable to store User " + error.message), null);
		}
		else if (result === Table.INSERT) {
			insertUser(user, callback);
		}
		else {
			updateUser(user, callback);
		}
	});
};

exports.restoreUser = function (id, callback) {
	let whereValues = new Map([["_id", id]]);
	let statementWithValues = userTable.createSQL(Table.SELECT, "*", null, whereValues, "");
	let statement = statementWithValues.keys().next().value;
	let values = statementWithValues.values().next().value;

	client.query(statement, values, (error, result) => {
		if (error) {
			callback(new Error("Unable to select User " + error.message), null);
		}
		else if (result.rowCount === 0) { // User.create() erwartet einen Fehler, wenn der User noch nicht existiert.
			callback(new Error("Unable to select User, User doesn't exists."), null);
		}
		else {
			callback(null, parseRowsToJSON(result.rows));
		}
	});
};

exports.deleteUser = function (userId, callback) {
	let args = new Map([["_id", userId]]);
	let statementWithValues = userTable.createSQL(Table.DELETE, null, null, args, "");
	let statement = statementWithValues.keys().next().value;
	let values = statementWithValues.values().next().value;

	client.query(statement, values, error => {
		if (error) {
			callback(new Error("Unable to delete User " + error.message), null);
		}
		else {
			callback(null);
		}
	});
};
