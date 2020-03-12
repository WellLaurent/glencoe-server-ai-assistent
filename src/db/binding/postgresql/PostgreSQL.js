const httpContext = require("express-http-context");	// must be the first required module

const pg = require("pg");

const Column = require("./Column");
const I18N = require("../../../I18N");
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
		new Column("userId", "text", 'NOT NULL REFERENCES "Users"("id") ON DELETE CASCADE'),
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
	let userLocale = httpContext.get(I18N.CONTEXT);

	connect(connection, "postgres", (error, connectedClient) => {
		if (error) {
			callback(error, null);
		}
		else {
			connectedClient.query(`SELECT datname FROM pg_catalog.pg_database WHERE lower(datname) = lower('${DATABASE_NAME}')`, (error, result) => {
				if (error) {
					connectedClient.end();
					callback(new Error(`${I18N.t(userLocale, "UnableAccessDatabase")}: ${error.message}`), null);
				}
				else if (result.rowCount === 0) {
					connectedClient.query(`CREATE DATABASE "${DATABASE_NAME}"`, error => {
						connectedClient.end();
						if (error) {
							callback(new Error(`${I18N.t(userLocale, "UnableCreateDatabase_databaseName", { databaseName: DATABASE_NAME })}: ${error.message}`), null);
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
	let userLocale = httpContext.get(I18N.CONTEXT);

	let client = new pg.Client(`postgresl://${connection.username}:${connection.password}@${connection.host}:${connection.port}/${databaseName}`);

	client.connect(error => {
		if (error) {
			callback(new Error(`${I18N.t(userLocale, "UnableConnectDatabase_databaseName", { databaseName })}: ${error.message}`), null);
		}
		else {
			callback(null, client);
		}
	});
}

async function createTables(callback) {
	let userLocale = httpContext.get(I18N.CONTEXT);

	for (let table of TABLES) {
		try {
			await client.query(table.getCreateStatement());
		}
		catch (error) {
			callback(new Error(`${I18N.t(userLocale, "UnableCreateTable_tableName", { tableName: table.name })}: ${error.message}`), null);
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
	let userLocale = httpContext.get(I18N.CONTEXT);

	client.query(usersTable.getSelectStatement(null, ["id"]), [userId], (error, result) => {
		if (error) {
			callback(error, null);
		}
		else if (result.rowCount === 0) {
			callback(new Error(I18N.t(userLocale, "UserNotExists_userId", { userId })), null);
		}
		else {
			callback(null, result.rows[0]);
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
	let userLocale = httpContext.get(I18N.CONTEXT);

	client.query(featureModelsTable.getSelectStatement(null, ["id", "userId"]), [featureModelId, userId], (error, result) => {	// eslint-disable-line sonarjs/no-identical-functions
		if (error) {
			callback(error, null);
		}
		else if (result.rowCount === 0) {
			callback(new Error(I18N.t(userLocale, "UserNotExists_userId", { userId })), null);
		}
		else {
			callback(null, result.rows[0]);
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
			callback(null, result.rows);
		}
	});
};
