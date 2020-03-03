const Database = require("../Database");

class FeatureModel {
	constructor(userId, gfm) {
		let _id = gfm.id;
		this._id = _id;
		this.userId = userId;
		this.gfm = gfm;
	}

	static delete(userId, featureModelId, callback) {
		FeatureModel.restore(userId, featureModelId, (error, featureModel) => {
			if (error) {
				callback(new Error(`Unable to delete feature model '${featureModel._id}': ${error.message}`), null);
			}
			else {
				Database.deleteFeatureModel(userId, featureModel._id, featureModel._rev, error => {
					if (error) {
						callback(new Error(error.message + ` Unable to delete feature model '${featureModel._id}'`), null);
					}
					else {
						callback(null, null);
					}
				});
			}
		});
	}

	static deleteAll(userId, callback) {
		Database.deleteAllFeatureModels(userId, callback);
	}

	static store(featureModel, callback) {
		FeatureModel.restore(featureModel.userId, featureModel._id, (error, existingFeatureModel) => {
			if (existingFeatureModel) {
				featureModel._rev = existingFeatureModel._rev;
			}

			Database.storeFeatureModel(featureModel, error => {
				if (error) {
					callback(new Error(error.message + ` Unable to store feature model '${featureModel._id}'`), null);
				}
				else {
					callback(null, null);
				}
			});
		});
	}

	static restore(userId, featureModelId, callback) {
		Database.restoreFeatureModel(userId, featureModelId, (error, featureModel) => {
			if (error) {
				callback(new Error(error.message + ` Unable to restore feature model '${featureModelId}'`), null);
			}
			else {
				callback(null, featureModel);
			}
		});
	}

	static restoreAll(userId, callback) {
		Database.restoreAllFeatureModels(userId, callback);
	}
}

module.exports = FeatureModel;
