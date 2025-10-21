const mongodb = require("mongodb");

let db = null;

/* Setup */

exports.setup = async function (connection) {
  const credentials = connection.username && connection.password ? `${connection.username}:${connection.password}@` : "";
  const connectionString = `mongodb://${credentials}${connection.host}:${connection.port}/${connection.database}`;
  const client = new mongodb.MongoClient(connectionString);
  await client.connect();

  db = client.db(connection.database);
};

function createUsersDatabase (callback) {
  testDatabase(USERS_DATABASE_NAME, error => {
    if (error) {
      createDatabase(USERS_DATABASE_NAME, callback);
    } else {
      callback(null, null);
    }
  });
}

/* User */

exports.createUser = function (user) {
  return db.createCollection(user.id);
};

exports.storeUser = function (user) {
  return db == null ? Promise.reject(NO_DATABASE_BINDING) : db.storeUser(user);
};

exports.restoreUser = function (userId) {
  return db == null ? Promise.reject(NO_DATABASE_BINDING) : db.restoreUser(userId);
};

exports.deleteUser = function (userId) {
  return db.drop(user.id);
};

/* FeatureModel */

exports.storeFeatureModel = function (featureModel) {
  return db == null ? Promise.reject(NO_DATABASE_BINDING) : db.storeFeatureModel(featureModel);
};

exports.restoreFeatureModel = function (userId, featureModelId) {
  return db == null ? Promise.reject(NO_DATABASE_BINDING) : db.restoreFeatureModel(userId, featureModelId);
};

exports.deleteFeatureModel = function (userId, featureModelId) {
  return db == null ? Promise.reject(NO_DATABASE_BINDING) : db.deleteFeatureModel(userId, featureModelId);
};

exports.restoreAllFeatureModels = function (userId) {
  return db == null ? Promise.reject(NO_DATABASE_BINDING) : db.restoreAllFeatureModels(userId);
};
