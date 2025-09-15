const nano = require('nano');

const USERS_DATABASE_NAME = 'users';

const SECURITY_OBJECT_DOC_NAME = '_security';

let client = null;
let username = null;

/* Setup */

exports.setup = function (connection, callback) {
  client = nano(`${connection.protocol}://${connection.username}:${connection.password}@${connection.host}:${connection.port}`);
  username = connection.username;

  createUsersDatabase(callback);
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

exports.createUser = function (user, callback) {
  createModelsDatabaseForUser(user, error => {
    if (error) {
      callback(error, null);
    } else {
      user._id = user.id;
      delete user.id;

      getDatabase(USERS_DATABASE_NAME).insert(user, returnNormalizedDocument(callback, user));
    }
  });
};

function createModelsDatabaseForUser (user, callback) {
  testDatabase(user.id, error => {
    if (error) {
      createDatabase(user.id, callback);
    } else {
      callback(null, null);
    }
  });
}

exports.storeUser = function (user, callback) {
  restoreUser(user.id, (error, restoredUser) => {
    if (error) {
      callback(error, null);
    } else {
      user._id = restoredUser._id;
      user._rev = restoredUser._rev;
      delete user.id;

      getDatabase(USERS_DATABASE_NAME).insert(user, returnNormalizedDocument(callback, user));
    }
  });
};

exports.restoreUser = function (userId, callback) {
  restoreUser(userId, returnNormalizedDocument(callback));
};

exports.deleteUser = function (userId, callback) {
  restoreUser(userId, (error, restoredUser) => {
    if (error) {
      callback(error, null);
    } else {
      deleteAllFeatureModels(userId, error => {
        if (error) {
          callback(error, null);
        } else {
          getDatabase(USERS_DATABASE_NAME).destroy(restoredUser._id, restoredUser._rev, returnNullOnSuccess(callback));
        }
      });
    }
  });
};

function restoreUser (userId, callback) {
  getDatabase(USERS_DATABASE_NAME).get(userId, callback);
}

/* FeatureModel */

exports.storeFeatureModel = function (featureModel, callback) {
  restoreFeatureModel(featureModel.userId, featureModel.id, (error, restoredFeatureModel) => {
    if (error) {
      featureModel._id = removeLeadingUnderscores(featureModel.id);
    } else {
      featureModel._id = restoredFeatureModel._id;
      featureModel._rev = restoredFeatureModel._rev;
    }
    delete featureModel.id;

    getDatabase(featureModel.userId).insert(featureModel, returnNormalizedDocument(callback, featureModel));
  });
};

exports.restoreFeatureModel = function (userId, featureModelId, callback) {
  restoreFeatureModel(userId, featureModelId, returnNormalizedDocument(callback));
};

exports.deleteFeatureModel = function (userId, featureModelId, callback) {
  restoreFeatureModel(userId, featureModelId, (error, restoredFeatureModel) => {
    if (error) {
      callback(error, null);
    } else {
      getDatabase(userId).destroy(restoredFeatureModel._id, restoredFeatureModel._rev, returnNullOnSuccess(callback));
    }
  });
};

function restoreFeatureModel (userId, featureModelId, callback) {
  getDatabase(userId).get(removeLeadingUnderscores(featureModelId), callback);
}

function removeLeadingUnderscores (id) {
  while (id[0] === '_') { // CouchDB does not allow value of _id starting with underscore
    id = id.substring(1);
  }
  return id;
}

exports.restoreAllFeatureModels = function (userId, callback) {
  getDatabase(userId).list({ include_docs: true }, (error, result) => { // eslint-disable-line camelcase
    if (error) {
      callback(error, null);
    } else {
      callback(null, result.rows.map(row => normalize(row.doc)));
    }
  });
};

function deleteAllFeatureModels (userId, callback) {
  client.db.destroy(userId, callback);
}

/* Common */

function testDatabase (databaseName, callback) {
  getSecurityObject(databaseName, returnNullOnSuccess(callback));
}

function createDatabase (databaseName, callback) {
  client.db.create(databaseName, error => {
    if (error) {
      callback(new Error(`Unable to create database '${databaseName}': ${error.message}`), null);
    } else {
      addDatabaseMember(databaseName, error => {
        if (error) {
          callback(new Error(`Unable to add member to database '${databaseName}': ${error.message}`), null);
        } else {
          callback(null, null);
        }
      });
    }
  });
}

function addDatabaseMember (databaseName, callback) {
  getSecurityObject(databaseName, (error, securityObject) => {
    if (error) {
      callback(error, null);
    } else {
      securityObject.members = securityObject.members || {};
      securityObject.members.names = securityObject.members.names || [];
      securityObject.members.names.push(username);

      client.request({
        db: databaseName,
        method: 'PUT',
        doc: SECURITY_OBJECT_DOC_NAME,
        body: securityObject
      }, error => {
        if (error) {
          callback(new Error(`Unable to update security object for database '${databaseName}': ${error.message}`), null);
        } else {
          callback(null, null);
        }
      });
    }
  });
}

function getSecurityObject (databaseName, callback) {
  getDatabase(databaseName).get(SECURITY_OBJECT_DOC_NAME, (error, securityObject) => {
    if (error) {
      callback(new Error(`Unable to get security object for database '${databaseName}': ${error.message}`), null);
    } else {
      callback(null, securityObject);
    }
  });
}

function getDatabase (databaseName) {
  return client.use(databaseName);
}

function returnNullOnSuccess (callback) {
  return error => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, null);
    }
  };
}

function returnNormalizedDocument (callback, overrideDocument = null) {
  return (error, document) => {
    if (error) {
      callback(error, null);
    } else {
      callback(null, normalize(overrideDocument || document));
    }
  };
}

function normalize (document) {
  document.id = document.id || document._id;
  delete document._id;
  delete document._rev;
  delete document.rev;
  delete document.ok;
  return document;
}
