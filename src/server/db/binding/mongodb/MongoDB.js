const { MongoClient } = require('mongodb');

const INVALID_SETUP = 'Invalid database setup';
const USER_DOCUMENT_ID = '__user__';

let db = null;

/* #region Setup */

exports.setup = async function (connection) {
  const authentication = connection.username && connection.password ? `${connection.username}:${connection.password}@` : '';
  const client = new MongoClient(`mongodb://${authentication}${connection.host}:${connection.port}`); // TODO: test without existing db
  await client.connect();

  db = client.db(connection.database);
};

/* #endregion */

/* #region User */

exports.createUser = async function (user) {
  if (!db) {
    throw new Error(INVALID_SETUP);
  }

  return db.collection(user.id).insertOne({ _id: USER_DOCUMENT_ID, ...user });
};

exports.storeUser = async function (user) {
  if (!db) {
    throw new Error(INVALID_SETUP);
  }

  return db.collection(user.id).findOneAndReplace({ _id: USER_DOCUMENT_ID }, user, { upsert: true, returnDocument: 'after' });
};

exports.restoreUser = async function (userId) {
  if (!db) {
    throw new Error(INVALID_SETUP);
  }

  return db.collection(userId).findOne({ _id: USER_DOCUMENT_ID });
};

exports.deleteUser = async function (userId) {
  if (!db) {
    throw new Error(INVALID_SETUP);
  }

  return db.drop(userId);
};

/* #endregion */

/* #region FeatureModel */

exports.storeFeatureModel = async function (featureModel) {
  if (!db) {
    throw new Error(INVALID_SETUP);
  }

  return db.collection(featureModel.userId).findOneAndReplace({ _id: featureModel.id }, featureModel.gfm, { upsert: true, returnDocument: 'after' });
};

exports.restoreFeatureModel = async function (userId, featureModelId) {
  if (!db) {
    throw new Error(INVALID_SETUP);
  }

  return db.collection(userId).findOne({ _id: featureModelId });
};

exports.restoreAllFeatureModels = async function (userId) {
  if (!db) {
    throw new Error(INVALID_SETUP);
  }

  return db.collection(userId).find({ _id: { $nin: [USER_DOCUMENT_ID] } });
};

exports.deleteFeatureModel = async function (userId, featureModelId) {
  if (!db) {
    throw new Error(INVALID_SETUP);
  }

  return db.collection(userId).deleteOne({ _id: featureModelId });
};

/* #endregion */
