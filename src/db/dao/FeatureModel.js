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

	static delete(userId, featureModelId, callback) {
		FeatureModel.restore(userId, featureModelId, (error, featureModel) => {
			if (error) {
				callback(new Error(`Unable to delete feature model '${featureModel._id}': ${error.message}`), null);
			}
			else {
				CouchDB.getDatabase(userId).destroy(featureModel._id, featureModel._rev, error => {
					if (error) {
						callback(new Error(`Unable to delete feature model '${featureModel._id}'`), null);
					}
					else {
						callback(null, null);
					}
				});
			}
		});
	}

	static deleteAll(userId, callback) {
		CouchDB.deleteDatabase(userId, callback);
	}

	static store(featureModel, callback) {
		FeatureModel.restore(featureModel.userId, featureModel._id, (error, existingFeatureModel) => {
			if (existingFeatureModel) {
				featureModel._rev = existingFeatureModel._rev;
			}

			CouchDB.getDatabase(featureModel.userId).insert(featureModel, error => {
				if (error) {
					callback(new Error(`Unable to store feature model '${featureModel._id}'`), null);
				}
				else {
					callback(null, null);
				}
			});
		});
	}

	static restore(userId, featureModelId, callback) {
		CouchDB.getDatabase(userId).get(featureModelId, (error, featureModel) => {
			if (error) {
				callback(new Error(`Unable to restore feature model '${featureModelId}'`), null);
			}
			else {
				callback(null, featureModel);
			}
		});
	}

	static restoreAll(userId, callback) {
		CouchDB.getAllDocuments(userId, callback);
	}
}

module.exports = FeatureModel;
