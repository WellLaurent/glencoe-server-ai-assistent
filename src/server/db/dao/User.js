const httpContext = require('express-http-context'); // must be the first required module

const crypto = require('crypto');

const AuthenticationProvider = require('../../../lib/communication/AuthenticationProvider');
const Database = require('../Database');
const I18N = require('../../I18N');

class User {
  constructor (authenticationProvider, id, email) {
    if (!Object.values(AuthenticationProvider).includes(authenticationProvider)) {
      throw new TypeError(`Unknown authentication provider '${authenticationProvider}'`);
    }
    this.authenticationProvider = authenticationProvider;

    if (typeof id !== 'string' || id.length === 0) {
      throw new TypeError("Argument 'id' must be a non-empty string");
    }
    this.id = `${authenticationProvider}-${id}`;

    if (typeof email !== 'string' || email.length === 0) {
      throw new TypeError("Argument 'email' must be a non-empty string");
    }
    this.email = email;

    this.password = null;

    this.lastResetRequest = null;
    this.resetCode = null;

    this.activated = false;
    this.activationCode = generateCode();

    this.firstSignIn = null;
    this.lastSignIn = null;

    this.settings = null;
  }

  static create (user, callback) {
    const userLocale = httpContext.get(I18N.CONTEXT);

    User.restore(user.id, (error, restoredUser) => {
      if (!error) {
        callback(new Error(I18N.t(userLocale, 'UserAlreadyExists_userId', { userId: restoredUser.id })), null);
      } else {
        Database.createUser(user, error => {
          if (error) {
            callback(error, null);
          } else {
            callback(null, user);
          }
        });
      }
    });
  }

  static signin (userId, callback) {
    const userLocale = httpContext.get(I18N.CONTEXT);

    User.restore(userId, (error, restoredUser) => {
      if (error) {
        callback(new Error(`${I18N.t(userLocale, 'UnableSignInUser_userId', { userId })}: ${error.message}`), null);
      } else {
        const now = new Date().toUTCString();
        if (!restoredUser.firstSignIn) {
          restoredUser.firstSignIn = now;
        }
        restoredUser.lastSignIn = now;

        User.store(restoredUser, callback);
      }
    });
  }

  static activate (userId, callback) {
    const userLocale = httpContext.get(I18N.CONTEXT);

    User.restore(userId, (error, restoredUser) => {
      if (error) {
        callback(new Error(`${I18N.t(userLocale, 'UnableActivateUser_userId', { userId })}: ${error.message}`), null);
      } else {
        restoredUser.activated = true;
        restoredUser.activationCode = null;

        User.store(restoredUser, callback);
      }
    });
  }

  static storeSettings (userId, settings, callback) {
    const userLocale = httpContext.get(I18N.CONTEXT);

    User.restore(userId, (error, restoredUser) => {
      if (error) {
        callback(new Error(`${I18N.t(userLocale, 'UnableStoreUserSettings_userId', { userId })}: ${error.message}`), null);
      } else {
        restoredUser.settings = settings;

        User.store(restoredUser, callback);
      }
    });
  }

  static requestResetPassword (userId, callback) {
    const userLocale = httpContext.get(I18N.CONTEXT);

    User.restore(userId, (error, restoredUser) => {
      if (error) {
        callback(new Error(`${I18N.t(userLocale, 'UnableRequestPasswordReset_userId', { userId })}: ${error.message}`), null);
      } else {
        restoredUser.lastResetRequest = Date.now();
        restoredUser.resetCode = generateCode();

        User.store(restoredUser, callback);
      }
    });
  }

  static resetPassword (userId, password, callback) {
    const userLocale = httpContext.get(I18N.CONTEXT);

    User.restore(userId, (error, restoredUser) => {
      if (error) {
        callback(new Error(`${I18N.t(userLocale, 'UnableResetPassword_userId', { userId })}: ${error.message}`), null);
      } else {
        restoredUser.password = password;
        restoredUser.lastResetRequest = null;
        restoredUser.resetCode = null;

        User.store(restoredUser, callback);
      }
    });
  }

  static store (user, callback) {
    const userLocale = httpContext.get(I18N.CONTEXT);

    Database.storeUser(user, error => {
      if (error) {
        callback(new Error(`${I18N.t(userLocale, 'UnableStoreUser_userId', { userId: user.id })}: ${error.message}`), null);
      } else {
        callback(null, user);
      }
    });
  }

  static restore (userId, callback) {
    const userLocale = httpContext.get(I18N.CONTEXT);

    Database.restoreUser(userId, (error, restoredUser) => {
      if (error) {
        callback(new Error(`${I18N.t(userLocale, 'UnableRestoreUser_userId', { userId })}: ${error.message}`), null);
      } else {
        callback(null, restoredUser);
      }
    });
  }

  static delete (userId, callback) {
    const userLocale = httpContext.get(I18N.CONTEXT);

    Database.deleteUser(userId, error => {
      if (error) {
        callback(new Error(`${I18N.t(userLocale, 'UnableDeleteUser_userId', { userId })}: ${error.message}`), null);
      } else {
        callback(null, null);
      }
    });
  }
}

function generateCode () {
  return crypto.randomBytes(6).readUIntBE(0, 6).toString().slice(0, 6);
}

module.exports = User;
