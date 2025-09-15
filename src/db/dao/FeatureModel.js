const httpContext = require('express-http-context'); // must be the first required module

const Database = require('../Database');
const I18N = require('../../I18N');

class FeatureModel {
  constructor (userId, gfm) {
    this.id = gfm.id;
    this.userId = userId;
    this.gfm = gfm;
  }

  static store (featureModel, callback) {
    const userLocale = httpContext.get(I18N.CONTEXT);

    Database.storeFeatureModel(featureModel, (error, storedFeatureModel) => {
      if (error) {
        callback(new Error(`${I18N.t(userLocale, 'UnableStoreFeatureModel_featureModelId', { featureModelId: featureModel.id })}: ${error.message}`), null);
      } else {
        callback(null, storedFeatureModel);
      }
    });
  }

  static restore (userId, featureModelId, callback) {
    const userLocale = httpContext.get(I18N.CONTEXT);

    Database.restoreFeatureModel(userId, featureModelId, (error, restoredFeatureModel) => {
      if (error) {
        callback(new Error(`${I18N.t(userLocale, 'UnableRestoreFeatureModel_featureModelId', { featureModelId })}: ${error.message}`), null);
      } else {
        callback(null, restoredFeatureModel);
      }
    });
  }

  static delete (userId, featureModelId, callback) {
    const userLocale = httpContext.get(I18N.CONTEXT);

    Database.deleteFeatureModel(userId, featureModelId, error => {
      if (error) {
        callback(new Error(`${I18N.t(userLocale, 'UnableDeleteFeatureModel_featureModelId', { featureModelId })}: ${error.message}`), null);
      } else {
        callback(null, null);
      }
    });
  }

  static restoreAll (userId, callback) {
    const userLocale = httpContext.get(I18N.CONTEXT);

    Database.restoreAllFeatureModels(userId, (error, featureModels) => {
      if (error) {
        callback(new Error(`${I18N.t(userLocale, 'UnableRestoreAllFeatureModels_userId', { userId })}: ${error.message}`), null);
      } else {
        callback(null, featureModels);
      }
    });
  }
}

module.exports = FeatureModel;
