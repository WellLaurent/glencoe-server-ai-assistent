const DatabaseBinding = require('./DatabaseBinding');

let binding = null;

/* #region Setup */

exports.setup = async function (dbBinding, dbConnection) {
  if (!Object.values(DatabaseBinding).includes(dbBinding)) {
    throw new TypeError(`Invalid database binding '${dbBinding}'`);
  }

  await dbBinding.setup(dbConnection);

  binding = dbBinding;
};

/* #endregion */

/* #region User */

exports.INVALID_SETUP = 'Invalid database setup';

exports.createUser = async function (user) {
  if (!binding) {
    throw new Error(exports.INVALID_SETUP);
  }

  return binding.createUser(user);
};

exports.storeUser = async function (user) {
  if (!binding) {
    throw new Error(exports.INVALID_SETUP);
  }

  return binding.storeUser(user);
};

exports.restoreUser = async function (userId) {
  if (!binding) {
    throw new Error(exports.INVALID_SETUP);
  }

  return binding.restoreUser(userId);
};

exports.deleteUser = async function (userId) {
  if (!binding) {
    throw new Error(exports.INVALID_SETUP);
  }

  return binding.deleteUser(userId);
};

/* #endregion */

/* #region FeatureModel */

exports.storeFeatureModel = async function (featureModel) {
  if (!binding) {
    throw new Error(exports.INVALID_SETUP);
  }

  return binding.storeFeatureModel(featureModel);
};

exports.restoreFeatureModel = async function (userId, featureModelId) {
  if (!binding) {
    throw new Error(exports.INVALID_SETUP);
  }

  return binding.restoreFeatureModel(userId, featureModelId);
};

exports.deleteFeatureModel = async function (userId, featureModelId) {
  if (!binding) {
    throw new Error(exports.INVALID_SETUP);
  }

  return binding.deleteFeatureModel(userId, featureModelId);
};

exports.restoreAllFeatureModels = async function (userId) {
  if (!binding) {
    throw new Error(exports.INVALID_SETUP);
  }

  return binding.restoreAllFeatureModels(userId);
};

/* #endregion */
