const { MongoClient, ObjectId } = require('mongodb');

const INVALID_SETUP = 'Invalid database setup';
const USER_DOCUMENT_ID = '__user__';

let db = null;

/* #region Setup */

exports.setup = async function (connection) {
  const authentication = connection.username && connection.password ? `${connection.username}:${connection.password}@` : '';
  console.log(`mongodb://${authentication}${connection.host}:${connection.port}/${connection.database}`);
  const client = new MongoClient(`mongodb://${authentication}${connection.host}:${connection.port}/${connection.database}`);
  await client.connect();

  db = client.db(connection.database);
};

/* #endregion */

/* #region User */

exports.createUser = async function (user) {
  if (!db) {
    throw new Error(INVALID_SETUP);
  }

  return db.collection(user.id).insertOne({ _id: ObjectId(USER_DOCUMENT_ID), ...user });
};

exports.storeUser = async function (user) {
  if (!db) {
    throw new Error(INVALID_SETUP);
  }

  return db.collection(user.id).findOneAndReplace(ObjectId(USER_DOCUMENT_ID), user, { upsert: true, returnDocument: 'after' });
};

exports.restoreUser = async function (userId) {
  if (!db) {
    throw new Error(INVALID_SETUP);
  }

  return db.collection(userId).findOne(ObjectId(USER_DOCUMENT_ID));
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

  return db.collection(featureModel.userId).findOneAndReplace(ObjectId(featureModel.id), featureModel.gfm, { upsert: true, returnDocument: 'after' });
};

exports.restoreFeatureModel = async function (userId, featureModelId) {
  if (!db) {
    throw new Error(INVALID_SETUP);
  }

  return db.collection(userId).findOne(ObjectId(featureModelId));
};

exports.restoreAllFeatureModels = async function (userId) {
  if (!db) {
    throw new Error(INVALID_SETUP);
  }

  return db.collection(userId).find({ _id: { $nin: [ObjectId(USER_DOCUMENT_ID)] } });
};

exports.deleteFeatureModel = async function (userId, featureModelId) {
  if (!db) {
    throw new Error(INVALID_SETUP);
  }

  return db.collection(userId).deleteOne(ObjectId(featureModelId));
};

/* #endregion */
