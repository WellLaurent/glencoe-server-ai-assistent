const CouchDB = require("./CouchDB");
const Postgresql = require("./Postgresql");
const User = require("./dao/User");
const Databasetype = {
	couchDB: 1,
	postgresSQL: 2
};

exports.initDatabase = function (connection, isCouchDB, callback) {
	if (isCouchDB) {
		this.Databasetype = Databasetype.couchDB;

		CouchDB.init(connection, new Set([User.DB_NAME]), error => {
			if (error) {
				callback(new Error("Unable to initalize CouchDB: " + error.message), null);
			}
			else {
				callback(null);
			}
		});
	}
	else {
		this.Databasetype = Databasetype.postgresSQL;

		Postgresql.init(connection, new Set([Postgresql.getRequiredUserTable(), Postgresql.getRequiredFeatureModelTable()]), error => {
			if (error) {
				callback(new Error("Unable to initalize PostgreSQL: " + error.message), null);
			}
			else {
				callback(null);
			}
		});
	}
};

exports.storeUser = function (user, callback) {
	if (this.Databasetype === Databasetype.couchDB) {
		CouchDB.getDatabase(User.DB_NAME).insert(user, error => {
			if (error) {
				callback(new Error("Unable to store user in CouchDB: "), null);
			}
			else {
				callback(null, user);
			}
		});
	}
};

exports.restoreUser = function (id, callback) {
	if (this.Databasetype === Databasetype.couchDB) {
		CouchDB.getDatabase(User.DB_NAME).get(id, (error, user) => {
			if (error) {
				callback(new Error("Unable to restore user in CouchDB: "), null);
			}
			else {
				callback(null, user);
			}
		});
	}
};

exports.deleteUser = function (id, rev, callback) {
	if (this.Databasetype === Databasetype.couchDB) {
		CouchDB.getDatabase(User.DB_NAME).destroy(id, rev, error => {
			if (error) {
				callback(new Error("Unable to delete user in CouchDB: "), null);
			}
			else {
				callback(null, id);
			}
		});
	}
};

exports.initFeatureModelsForUser = function (id, user, callback) {
	if (this.Databasetype === Databasetype.couchDB) {
		CouchDB.testDatabase(id, error => {
			if (error) {
				CouchDB.createDatabase(id, error => {
					if (error) {
						callback(new Error("Unable to init feature models for user in CouchDB "), null);
					}
					else {
						callback(null, user);
					}
				});
			}
			else {
				callback(null, user);
			}
		});
	}
};

exports.deleteFeatureModel = function (userId, featureModelID, featureModelRev, callback) {
	if (this.Databasetype === Databasetype.couchDB) {
		CouchDB.getDatabase(userId).destroy(modifiyFeatureModelID(featureModelID), featureModelRev, error => {
			if (error) {
				callback(new Error("Unable to delete feature model in CouchDB "), null);
			}
			else {
				callback(null, null);
			}
		});
	}
};

exports.deleteAllFeatureModels = function (userId, callback) {
	if (this.Databasetype === Databasetype.couchDB) {
		CouchDB.deleteDatabase(userId, callback);
	}
};

exports.storeFeatureModel = function (featureModel, callback) {
	if (this.Databasetype === Databasetype.couchDB) {
		CouchDB.getDatabase(featureModel.userId).insert(featureModel, error => {
			if (error) {
				callback(new Error("Unable to store feature model in CouchDB "), null);
			}
			else {
				callback(null, null);
			}
		});
	}
};

exports.restoreFeatureModel = function (userId, featureModelId, callback) {
	if (this.Databasetype === Databasetype.couchDB) {
		CouchDB.getDatabase(userId).get(modifiyFeatureModelID(featureModelId), (error, featureModel) => {
			if (error) {
				callback(new Error("Unable to restore feature model in CouchDB "), null);
			}
			else {
				callback(null, featureModel);
			}
		});
	}
};

exports.getAllFeatureModels = function (userId, callback) {
	if (this.Databasetype === Databasetype.couchDB) {
		CouchDB.getAllDocuments(userId, callback);
	}
};

// CouchDB does not allow _id starting with underscore
function modifiyFeatureModelID(aID) {
	while (aID[0] === "_") {
		aID = aID.substring(1);
	}

	return aID;
}
