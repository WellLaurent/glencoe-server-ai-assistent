const BINDING_MISSING = 'Database binding missing';
const SETUP_MISSING = 'Database setup missing';

let binding = null;

/* #region Setup */

exports.setup = async function (dbBinding, dbConnection) {
  if (dbBinding == null) {
    throw new Error(BINDING_MISSING);
  }

  await dbBinding.setup(dbConnection);

  binding = dbBinding;
};

/* #endregion */

/* #region User */

exports.createUser = async function (user) {
  if (binding == null) {
    throw new Error(SETUP_MISSING);
  }

  return binding.createUser(user);
};

exports.storeUser = async function (user) {
  if (binding == null) {
    throw new Error(SETUP_MISSING);
  }

  return binding.storeUser(user);
};

exports.restoreUser = async function (userId) {
  if (binding == null) {
    throw new Error(SETUP_MISSING);
  }

  return binding.restoreUser(userId);
};

exports.deleteUser = async function (userId) {
  if (binding == null) {
    throw new Error(SETUP_MISSING);
  }

  return binding.deleteUser(userId);
};

/* #endregion */

/* #region FeatureModel */

exports.storeFeatureModel = async function (featureModel) {
  if (binding == null) {
    throw new Error(SETUP_MISSING);
  }

  return binding.storeFeatureModel(featureModel);
};

exports.restoreFeatureModel = async function (userId, featureModelId) {
  if (binding == null) {
    throw new Error(SETUP_MISSING);
  }

  return binding.restoreFeatureModel(userId, featureModelId);
};

exports.deleteFeatureModel = async function (userId, featureModelId) {
  if (binding == null) {
    throw new Error(SETUP_MISSING);
  }

  return binding.deleteFeatureModel(userId, featureModelId);
};

exports.restoreAllFeatureModels = async function (userId) {
  if (binding == null) {
    throw new Error(SETUP_MISSING);
  }

  return binding.restoreAllFeatureModels(userId);
};

/* #endregion */
