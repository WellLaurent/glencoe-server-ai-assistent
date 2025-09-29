const NO_DATABASE_BINDING = 'No database binding';

let db = null;

/* Setup */

exports.setup = function (binding, connection) {
  db = binding;
  return db == null ? Promise.reject(NO_DATABASE_BINDING) : db.setup(connection);
};

/* User */

exports.createUser = function (user) {
  return db == null ? Promise.reject(NO_DATABASE_BINDING) : db.createUser(user);
};

exports.storeUser = function (user) {
  return db == null ? Promise.reject(NO_DATABASE_BINDING) : db.storeUser(user);
};

exports.restoreUser = function (userId) {
  return db == null ? Promise.reject(NO_DATABASE_BINDING) : db.restoreUser(userId);
};

exports.deleteUser = function (userId) {
  return db == null ? Promise.reject(NO_DATABASE_BINDING) : db.deleteUser(userId);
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
