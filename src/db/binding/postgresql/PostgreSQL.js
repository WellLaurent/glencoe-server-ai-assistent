const pg = require("pg");

const Column = require("./Column");
const Table = require("./Table");

const DATABASE_NAME = "glencoe";

let usersTable = null;
let featureModelsTable = null;

const TABLES = [
	usersTable = new Table("Users", [
		new Column("id", "text", "NOT NULL"),
		new Column("authenticationProvider", "text", "NOT NULL"),
		new Column("email", "text", "NOT NULL"),
		new Column("password", "text"),
		new Column("lastResetRequest", "bigint"),
		new Column("resetCode", "text"),
		new Column("activated", "boolean", "NOT NULL"),
		new Column("activationCode", "text"),
		new Column("firstSignIn", "text"),
		new Column("lastSignIn", "text"),
		new Column("settings", "json")
	], ["id"]),
	featureModelsTable = new Table("Models", [
		new Column("id", "text", "NOT NULL"),
		new Column("userId", "text", 'NOT NULL REFERENCES "Users"(id)'),
		new Column("gfm", "json", "NOT NULL")
	], ["id", "userId"])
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
					callback(new Error(`Unable to access database: ${error.message}`), null);
				}
				else if (result.rowCount === 0) {
					connectedClient.query(`CREATE DATABASE "${DATABASE_NAME}"`, error => {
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
			callback(new Error(`Unable to connect to database: ${error.message}`), null);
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
			callback(new Error(`Unable to create table '${table.name}': ${error.message}`), null);
		}
	}

	callback(null, null);
}

/* User */

exports.createUser = function (user, callback) {
	client.query(usersTable.getInsertStatement(), [
		user.id,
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
	client.query(usersTable.getUpdateStatement([
		"authenticationProvider",
		"email",
		"password",
		"lastResetRequest",
		"resetCode",
		"activated",
		"activationCode",
		"firstSignIn",
		"lastSignIn",
		"settings",
	], ["id"]), [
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
		user.id
	], callback);
};

exports.restoreUser = function (userId, callback) {
	client.query(usersTable.getSelectStatement(null, ["id"]), [userId], (error, result) => {
		if (error) {
			callback(error, null);
		}
		else if (result.rowCount === 0) {
			callback(new Error(`User '${userId}' does not exist`), null);
		}
		else {
			callback(null, parseRowsToJSON(result.rows));
		}
	});
};

exports.deleteUser = function (userId, callback) {
	client.query(usersTable.getDeleteStatement(["id"]), [userId], callback);
};

/* FeatureModel */

exports.storeFeatureModel = function (featureModel, callback) {
	client.query(featureModelsTable.getUpsertStatement(), [featureModel.id, featureModel.userId, featureModel.gfm], callback);
};

exports.restoreFeatureModel = function (userId, featureModelId, callback) {
	client.query(featureModelsTable.getSelectStatement(null, ["id", "userId"]), [featureModelId, userId], (error, result) => {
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
	client.query(featureModelsTable.getDeleteStatement(["id", "userId"]), [featureModelId, userId], callback);
};

exports.restoreAllFeatureModels = function (userId, callback) {
	client.query(featureModelsTable.getSelectStatement(null, ["userId"]), [userId], (error, result) => {
		if (error) {
			callback(error, null);
		}
		else if (result.rowCount === 0) {
			callback(null, []);
		}
		else {
			callback(null, parseRowsToJSON(result.rows));
		}
	});
};

exports.deleteAllFeatureModels = function (userId, callback) {
	client.query(featureModelsTable.getDeleteStatement(["userId"]), [userId], callback);
};

/* Common */

function parseRowsToJSON(rows) {	// TODO: returns array of objects now. should return single object or array? remove?
	let result = "";

	for (let row of rows) {
		result += JSON.stringify(row);
	}

	return JSON.parse(result);
}
