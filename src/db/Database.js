const User = require("./dao/User");

let db = null;

/* Setup */

exports.setup = function (binding, connection, callback) {
	db = binding;

	db.setup(connection, error => {
		if (error) {
			callback(new Error(`Unable to setup database: ${error.message}`), null);
		}
		else {
			callback(null, null);
		}
	});
};

/* User */

exports.createUser = function (user, callback) {
	db.createUser(user, callback);
}

exports.storeUser = function (user, callback) {
	db.storeUser(user, callback);
};

exports.restoreUser = function (userId, callback) {
	db.restoreUser(userId, callback);
};

exports.deleteUser = function (userId, callback) {
	exports.deleteAllFeatureModels(userId, error => {
		if (error) {
			callback(error, null);
		}
		else {
			db.deleteUser(userId, callback);
		}
	})
};

/* FeatureModel */

exports.storeFeatureModel = function (featureModel, callback) {
	db.storeFeatureModel(featureModel, callback);
};

exports.restoreFeatureModel = function (userId, featureModelId, callback) {
	db.restoreFeatureModel(userId, featureModelId, callback);
};

exports.deleteFeatureModel = function (userId, featureModelID, callback) {
	db.deleteFeatureModel(userId, featureModelID, callback);
};

exports.restoreAllFeatureModels = function (userId, callback) {
	db.restoreAllFeatureModels(userId, callback);
};

exports.deleteAllFeatureModels = function (userId, callback) {
	db.deleteAllFeatureModels(userId, callback);
};
