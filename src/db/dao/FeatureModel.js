const Database = require("../Database");

class FeatureModel {
	constructor(userId, gfm) {
		this.id = gfm.id;
		this.userId = userId;
		this.gfm = gfm;
	}

	static store(featureModel, callback) {
		Database.storeFeatureModel(featureModel, (error, storedFeatureModel) => {
			if (error) {
				callback(new Error(`Unable to store feature model '${featureModel.id}': ${error.message}`), null);
			}
			else {
				callback(null, storedFeatureModel);
			}
		});
	}

	static restore(userId, featureModelId, callback) {
		Database.restoreFeatureModel(userId, featureModelId, (error, restoredFeatureModel) => {
			if (error) {
				callback(new Error(`Unable to restore feature model '${featureModelId}': ${error.message}`), null);
			}
			else {
				callback(null, restoredFeatureModel);
			}
		});
	}

	static delete(userId, featureModelId, callback) {
		Database.deleteFeatureModel(userId, featureModelId, error => {
			if (error) {
				callback(new Error(`Unable to delete feature model '${featureModelId}': ${error.message}`), null);
			}
			else {
				callback(null, null);
			}
		});
	}

	static restoreAll(userId, callback) {
		Database.restoreAllFeatureModels(userId, (error, featureModels) => {
			if (error) {
				callback(new Error(`Unable to restore all feature models of user '${userId}': ${error.message}`), null);
			}
			else {
				callback(null, featureModels);
			}
		});
	}

	static deleteAll(userId, callback) {
		Database.deleteAllFeatureModels(userId, error => {
			if (error) {
				callback(new Error(`Unable to delete all feature models of user '${userId}': ${error.message}`), null);
			}
			else {
				callback(null, null);
			}
		});
	}
}

module.exports = FeatureModel;
