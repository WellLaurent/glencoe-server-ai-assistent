const httpContext = require('express-http-context'); // must be the first required module

const Database = require('../Database');
const I18N = require('../../I18N');

class FeatureModel {
  constructor (userId, gfm) {
    this.id = gfm.id;
    this.userId = userId;
    this.gfm = gfm;
  }

  static async store (featureModel) {
    try {
      return await Database.storeFeatureModel(featureModel);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableStoreFeatureModel_featureModelId', { featureModelId: featureModel.id })}: ${error.message}`);
    }
  }

  static async restore (userId, featureModelId) {
    try {
      return await Database.restoreFeatureModel(userId, featureModelId);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableRestoreFeatureModel_featureModelId', { featureModelId })}: ${error.message}`);
    }
  }

  static async delete (userId, featureModelId) {
    try {
      await Database.deleteFeatureModel(userId, featureModelId);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableDeleteFeatureModel_featureModelId', { featureModelId })}: ${error.message}`);
    }
  }

  static async restoreAll (userId, callback) {
    try {
      return await Database.restoreAllFeatureModels(userId);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableRestoreAllFeatureModels_userId', { userId })}: ${error.message}`);
    }
  }
}

module.exports = FeatureModel;
