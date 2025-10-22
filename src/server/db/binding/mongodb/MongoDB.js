const { MongoClient, ObjectId } = require('mongodb');

const USER_DOCUMENT_ID = '__user__';

let db = null;

/* #region Setup */

exports.setup = async function (connection) {
  const client = new MongoClient(`mongodb://${connection.username && connection.password ? `${connection.username}:${connection.password}@` : ''}${connection.host}:${connection.port}`);
  await client.connect();

  db = client.db(connection.database);
};

/* #endregion */

/* #region User */

exports.createUser = function (user) {
  return exports.storeUser(user);
};

exports.storeUser = function (user) {
  return db.collection(user.id).findOneAndReplace(ObjectId(USER_DOCUMENT_ID), user, { upsert: true, returnDocument: 'after' });
};

exports.restoreUser = function (userId) {
  return db.collection(userId).findOne(ObjectId(USER_DOCUMENT_ID));
};

exports.deleteUser = function (userId) {
  return db.drop(userId);
};

/* #endregion */

/* #region FeatureModel */

exports.storeFeatureModel = function (featureModel) {
  return db.collection(featureModel.userId).findOneAndReplace(ObjectId(featureModel.id), featureModel.gfm, { upsert: true, returnDocument: 'after' });
};

exports.restoreFeatureModel = function (userId, featureModelId) {
  return db.collection(userId).findOne(ObjectId(featureModelId));
};

exports.deleteFeatureModel = function (userId, featureModelId) {
  return db.collection(userId).deleteOne(ObjectId(featureModelId));
};

exports.restoreAllFeatureModels = function (userId) {
  return db.collection(userId).find({ _id: { $nin: [ObjectId(USER_DOCUMENT_ID)] } });
};

/* #endregion */
