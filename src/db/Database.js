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
			callback(null);
		}
	});
};

exports.restoreUser = function (userId, callback) {
	db.restoreUser(userId, (error, user) => {
		if (error) {
			callback(new Error(`Unable to restore user: ${error.message}`), null);
		}
		else {
			callback(error, user);
		}
	});
};

exports.deleteUser = function (userId, rev, callback) {	// TODO: remove rev
	db.deleteUser(userId, error => {
		if (error) {
			callback(new Error(`Unable to delete user: ${error.message}`), null);
		}
		else {
			callback(null);
		}
	});
};

/* FeatureModel */

exports.restoreAllFeatureModels = function (userId, callback) {
	db.restoreAllFeatureModels(userId, (error, featureModels) => {
		if (error) {
			callback(new Error(`Unable to restore all feature models: ${error.message}`), null);
		}
		else {
			callback(null, featureModels);
		}
	});
};

exports.deleteAllFeatureModels = function (userId, callback) {
	db.deleteAllFeatureModels(userId, error => {
		if (error) {
			callback(new Error(`Unable to delete all feature models: ${error.message}`), null);
		}
		else {
			callback(null);
		}
	});
};

exports.storeFeatureModel = function (featureModel, callback) {
	db.storeFeatureModel(featureModel, error => {
		if (error) {
			callback(new Error(`Unable to store feature model: ${error.message}`), null);
		}
		else {
			callback(null);
		}
	});
};

exports.restoreFeatureModel = function (userId, featureModelId, callback) {
	db.restoreFeatureModel(userId, featureModelId, (error, featureModel) => {
		if (error) {
			callback(new Error(`Unable to restore feature model: ${error.message}`), null);
		}
		else {
			callback(null, featureModel);
		}
	});
};

exports.deleteFeatureModel = function (userId, featureModelID, featureModelRev, callback) {	// TODO: remove rev
	db.deleteFeatureModel(userId, featureModelID, error => {
		if (error) {
			callback(new Error(`Unable to delete feature model: ${error.message}`), null);
		}
		else {
			callback(null);
		}
	});
};
