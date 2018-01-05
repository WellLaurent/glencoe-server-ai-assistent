const CouchDB = require("../CouchDB");

class FeatureModel {
	constructor(userId, gfm) {
		let _id = gfm.id;
		while (_id[0] === "_") {
			_id = _id.substr(1);
		}

		this._id = _id;
		this.userId = userId;
		this.gfm = gfm;
	}

	getUserId() {
		return this.userId;
	}

	getGFM() {
		return this.gfm;
	}

	store(callback) {
		FeatureModel.restore(this.userId, this._id, (error, existingFeatureModel) => {
			if (!error) {
				this._rev = existingFeatureModel._rev;
			}

			let databaseName = FeatureModel.getDatabaseName(this.userId);
			CouchDB.getOrCreateDatabase(databaseName, (error, database) => {
				if (error) {
					callback(error, null);
				}
				else {
					database.insert(this, error => {
						if (error) {
							callback(new Error(`Unable to insert feature model '${this._id}'.`), null);
						}
						else {
							callback(null, null);
						}
					});
				}
			});
		});
	}

	static restore(userId, featureModelId, callback) {
		CouchDB.getDatabase(FeatureModel.getDatabaseName(userId), (error, database) => {
			if (error) {
				callback(error, null);
			}
			else {
				database.get(featureModelId, (error, existingFeatureModelDocument) => {
					if (error) {
						callback(new Error(`Unable to get feature model '${featureModelId}'.`), null);
					}
					else {
						callback(null, FeatureModel.fromDocument(existingFeatureModelDocument));
					}
				});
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
