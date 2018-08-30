const CouchDB = require("../CouchDB");

class FeatureModel {
	constructor(userId, gfm) {
		// CouchDB does not allow _id starting with underscore
		let _id = gfm.id;
		while (_id[0] === "_") {
			_id = _id.substring(1);
		}

		this._id = _id;
		this.userId = userId;
		this.gfm = gfm;
	}

	static store(featureModel, callback) {
		FeatureModel.restore(featureModel.userId, featureModel._id, (error, existingFeatureModel) => {
			if (existingFeatureModel) {
				featureModel._rev = existingFeatureModel._rev;
			}

			CouchDB.getDatabase(FeatureModel.getDatabaseName(featureModel.userId)).insert(featureModel, error => {
				if (error) {
					callback(new Error(`Unable to insert feature model '${featureModel._id}'.`), null);
				}
				else {
					callback(null, null);
				}
			});
		});
	}

	static restore(userId, featureModelId, callback) {
		CouchDB.getDatabase(FeatureModel.getDatabaseName(userId)).get(featureModelId, (error, existingFeatureModelDocument) => {
			if (error) {
				callback(new Error(`Unable to get feature model '${featureModelId}'.`), null);
			}
			else {
				callback(null, FeatureModel.fromDocument(existingFeatureModelDocument));
			}
		});
	}

	static restoreAll(userId, callback) {
		CouchDB.getAllDocuments(FeatureModel.getDatabaseName(userId), callback);
	}

	static delete(userId, featureModelId, callback) {
		FeatureModel.restore(userId, featureModelId, (error, featureModel) => {
			if (error) {
				callback(new Error(`Feature model '${featureModelId}' does not exist.`), null);
			}
			else {
				CouchDB.getDatabase(FeatureModel.getDatabaseName(userId)).destroy(featureModel._id, featureModel._rev, error => {
					if (error) {
						callback(new Error(`Unable to delete feature model '${featureModel._id}'.`), null);
					}
					else {
						callback(null, null);
					}
				});
			}
		});
	}

	static deleteAll(userId, callback) {
		CouchDB.deleteDatabase(FeatureModel.getDatabaseName(userId), callback);
	}

	static fromDocument(document) {
		let featureModel = new FeatureModel(document.userId, document.gfm);
		featureModel._rev = document._rev;
		return featureModel;
	}

	static getDatabaseName(userId) {
		return `glencoe-${userId}`;
	}
}

module.exports = FeatureModel;
