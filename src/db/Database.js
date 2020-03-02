const User = require("./dao/User");

let db = null;

/* init */

exports.init = function (binding, connection, callback) {
	db = binding;

	db.init(connection, error => {
		if (error) {
			callback(new Error(`Unable to initalize database: ${error.message}`), null);
		}
		else {
			callback(null);
		}
	});
};

/* User */

exports.storeUser = function (user, callback) {
	db.storeUser(user, error => {
		if (error) {
			callback(new Error(`Unable to store user: ${error.message}`), null);
		}
		else {
			callback(null, user);
		}
	});
};

exports.restoreUser = function (id, callback) {
	if (db === Databasetype.couchDB) {
		CouchDB.getDatabase(User.DB_NAME).get(id, (error, user) => {
			if (error) {
				callback(new Error(`Unable to restore user: ${error.message}`), null);
			}
			else {
				callback(null, user);
			}
		});
	}
	else {
		PostgreSQL.restoreUser(id, (error, user) => {
			if (error) {
				callback(new Error(`Unable to restore user: ${error.message}`), null);
			}
			else {
				callback(error, user);
			}
		});
	}
};

exports.deleteUser = function (id, rev, callback) {
	if (db === Databasetype.couchDB) {
		CouchDB.getDatabase(User.DB_NAME).destroy(id, rev, error => {
			if (error) {
				callback(new Error(`Unable to delete user: ${error.message}`), null);
			}
			else {
				callback(null, id);
			}
		});
	}
	else {
		PostgreSQL.deleteUser(id, error => {
			if (error) {
				callback(new Error(`Unable to delete user: ${error.message}`), null);
			}
			else {
				callback(null, id);
			}
		});
	}
};

/* FeatureModel */

// Only for CouchDB -> when PostgreSQL call callback
exports.initFeatureModelsForUser = function (id, user, callback) {
	if (db === Databasetype.couchDB) {
		CouchDB.testDatabase(id, error => {
			if (error) {
				CouchDB.createDatabase(id, error => {
					if (error) {
						callback(new Error(`Unable to init feature models for user: ${error.message}`), null);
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
	else {
		callback(null, user);
	}
};

exports.deleteFeatureModel = function (userId, featureModelID, featureModelRev, callback) {
	if (db === Databasetype.couchDB) {
		CouchDB.getDatabase(userId).destroy(modifiyFeatureModelID(featureModelID), featureModelRev, error => {
			if (error) {
				callback(new Error(`Unable to delete feature model: ${error.message}`), null);
			}
			else {
				callback(null, null);
			}
		});
	}
	else {
		PostgreSQL.deleteFeatureModel(featureModelID, error => {
			if (error) {
				callback(new Error(`Unable to delete feature model: ${error.message}`), null);
			}
			else {
				callback(null, null);
			}
		});
	}
};

exports.deleteAllFeatureModels = function (userId, callback) {
	if (db === Databasetype.couchDB) {
		CouchDB.deleteDatabase(userId, callback);
	}
	else {
		PostgreSQL.deleteAllFeatureModels(userId, callback);
	}
};

exports.storeFeatureModel = function (featureModel, callback) {
	if (db === Databasetype.couchDB) {
		CouchDB.getDatabase(featureModel.userId).insert(featureModel, error => {
			if (error) {
				callback(new Error(`Unable to store feature model: ${error.message}`), null);
			}
			else {
				callback(null, null);
			}
		});
	}
	else {
		PostgreSQL.storeFeatureModel(featureModel, error => {
			if (error) {
				callback(new Error(`Unable to store feature model: ${error.message}`), null);
			}
			else {
				callback(null, null);
			}
		});
	}
};

exports.restoreFeatureModel = function (userId, featureModelId, callback) {
	if (db === Databasetype.couchDB) {
		CouchDB.getDatabase(userId).get(modifiyFeatureModelID(featureModelId), (error, featureModel) => {
			if (error) {
				callback(new Error(`Unable to restore feature model: ${error.message}`), null);
			}
			else {
				callback(null, featureModel);
			}
		});
	}
	else {
		PostgreSQL.restoreFeatureModel(featureModelId, (error, featureModel) => {
			if (error) {
				callback(new Error(`Unable to select feature model: ${error.message}`), null);
			}
			else {
				callback(null, featureModel);
			}
		});
	}
};

exports.getAllFeatureModels = function (userId, callback) {
	if (db === Databasetype.couchDB) {
		CouchDB.getAllDocuments(userId, callback);
	}
	else {
		PostgreSQL.getAllFeatureModels(userId, callback);
	}
};

// CouchDB does not allow _id starting with underscore
function modifiyFeatureModelID(aID) {
	while (aID[0] === "_") {
		aID = aID.substring(1);
	}

	return aID;
}
