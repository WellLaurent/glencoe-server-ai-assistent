const BINDING_MISSING = 'Database binding missing';
const SETUP_MISSING = 'Database setup missing';

let db = null;

/* Setup */

exports.setup = async function (binding, connection) {
  if (binding == null) {
    throw new Error(BINDING_MISSING); // TODO: test
  }

  await binding.setup(connection);

  db = binding;
};

/* User */

exports.createUser = function (user) {
  return db == null ? Promise.reject(SETUP_MISSING) : db.createUser(user);
};

exports.storeUser = function (user) {
  return db == null ? Promise.reject(SETUP_MISSING) : db.storeUser(user);
};

exports.restoreUser = function (userId) {
  return db == null ? Promise.reject(SETUP_MISSING) : db.restoreUser(userId);
};

exports.deleteUser = function (userId) {
  return db == null ? Promise.reject(SETUP_MISSING) : db.deleteUser(userId);
};

/* FeatureModel */

exports.storeFeatureModel = function (featureModel) {
  return db == null ? Promise.reject(SETUP_MISSING) : db.storeFeatureModel(featureModel);
};

exports.restoreFeatureModel = function (userId, featureModelId) {
  return db == null ? Promise.reject(SETUP_MISSING) : db.restoreFeatureModel(userId, featureModelId);
};

exports.deleteFeatureModel = function (userId, featureModelId) {
  return db == null ? Promise.reject(SETUP_MISSING) : db.deleteFeatureModel(userId, featureModelId);
};

exports.restoreAllFeatureModels = function (userId) {
  return db == null ? Promise.reject(SETUP_MISSING) : db.restoreAllFeatureModels(userId);
};
