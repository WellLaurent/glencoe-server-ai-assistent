const pg = require("pg");

const Column = require("./Column");
const Table = require("./Table");

const DATABASE_NAME = "glencoe";

let usersTable = null;
let featureModelsTable = null;

const TABLES = [	// TODO: create indexes?
	usersTable = new Table("Users", [
		new Column("_id", "text", true, null, "UNIQUE NOT NULL"),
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
	featureModelsTable = new Table("Models", [
		new Column("_id", "text", true, null, "UNIQUE NOT NULL"),
		new Column("userId", "integer", false, "REFERENCES Users(_id) NOT NULL"),
		new Column("gfm", "json", false, null, "NOT NULL")
	])
];

let client = null;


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
			await client.query(table.getCreateStatement());
		}
		catch (error) {
			callback(new Error(`Unable to create table '${table.name}'`), null);
		}
	}

	callback(null, null);
}

/* User */

exports.restoreUser = function (id, callback) {
	client.query(usersTable.getSelectStatement(null, ["_id"]), [userId], (error, result) => {
		if (error) {
			callback(error, null);
		}
		else if (result.rowCount === 0) {
			callback(new Error(`User '${id}' does not exist`), null);
		}
		else {
			callback(null, parseRowsToJSON(result.rows));
		}
	});
};

exports.deleteUser = function (userId, callback) {
	client.query(usersTable.getDeleteStatement(["_id"]), [userId], callback);
};

/* FeatureModel */

function insertFeatureModel(featureModel, callback) {
	client.query(featureModelsTable.getInsertStatement(), [featureModel._id, featureModel.userId, featureModel.gfm], callback);
}

function updateFeatureModel(featureModel, callback) {
	client.query(featureModelsTable.getUpdateStatement(["gfm"], ["_id"]), [featureModel.gfm, featureModel._id], callback);
}

exports.restoreFeatureModel = function (userId, featureModelId, callback) {
	client.query(featureModelsTable.getSelectStatement(null, ["_id"]), [featureModelId], (error, result) => {
		if (error) {
			callback(error, null);
		}
		else if (result.rowCount === 0) {
			callback(new Error(`Feature model '${featureModelId}' does not exist`), null);
		}
		else {
			callback(null, parseRowsToJSON(result.rows));
		}
	});
};

exports.deleteFeatureModel = function (userId, featureModelId, callback) {
	client.query(featureModelsTable.getDeleteStatement(["_id"]), [featureModelId], callback);
};

exports.deleteAllFeatureModels = function (userId, callback) {
	client.query(featureModelsTable.getDeleteStatement(["userId"]), [userId], callback);
};

/* Common */



/* TODO */

exports.createUser = function (user, callback) {
	client.query(usersTable.getInsertStatement(), [
		user._id,
		user.authenticationProvider,
		user.email,
		user.password,
		user.lastResetRequest,
		user.resetCode,
		user.activated,
		user.activationCode,
		user.firstSignIn,
		user.lastSignIn,
		user.settings
	], callback);
};

exports.storeUser = function (user, callback) {
	client.query(usersTable.getUpdateStatement([], ["userId"]), [
		user.authenticationProvider,
		user.email,
		user.password,
		user.lastResetRequest,
		user.resetCode,
		user.activated,
		user.activationCode,
		user.firstSignIn,
		user.lastSignIn,
		user.settings,
		userId
	], callback);
};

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

function testRowExistence(statement, values, callback) {
	client.query(statement, values, (error, result) => {
		if (error) {
			callback(new Error(`Unable to test row existence: ${error.message}`), null);
		}
		else if (result.rowCount === 0) {
			callback(null, Table.INSERT);
		}
		else {
			callback(null, Table.UPDATE);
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

exports.restoreAllFeatureModels = function (userID, callback) {
	let subSelectValues = new Map([["_id", userID]]);
	let subSelectWithValues = usersTable.createSQL(Table.SELECT, "ID", null, subSelectValues, "");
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
