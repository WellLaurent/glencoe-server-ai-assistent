const httpContext = require('express-http-context'); // must be the first required module

const crypto = require('node:crypto');

const AuthenticationProvider = require('../../../lib/glencoe-lib').AuthenticationProvider;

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

  static async create (user) {
    try {
      return await Database.createUser(user);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UserAlreadyExists_userId', { userId: user.id })}: ${error.message}`);
    }
  }

  static async signin (userId) {
    try {
      const restoredUser = await User.restore(userId);

      const now = new Date().toUTCString();
      if (!restoredUser.firstSignIn) {
        restoredUser.firstSignIn = now;
      }
      restoredUser.lastSignIn = now;

      return await User.store(restoredUser);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableSignInUser_userId', { userId })}: ${error.message}`);
    }
  }

  static async activate (userId) {
    try {
      const restoredUser = await User.restore(userId);

      restoredUser.activated = true;
      restoredUser.activationCode = null;

      return await User.store(restoredUser);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableActivateUser_userId', { userId })}: ${error.message}`);
    }
  }

  static async storeSettings (userId, settings) {
    try {
      const restoredUser = await User.restore(userId);

      restoredUser.settings = settings;

      return await User.store(restoredUser);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableStoreUserSettings_userId', { userId })}: ${error.message}`);
    }
  }

  static async requestResetPassword (userId) {
    try {
      const restoredUser = await User.restore(userId);

      restoredUser.lastResetRequest = Date.now();
      restoredUser.resetCode = generateCode();

      return await User.store(restoredUser);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableRequestPasswordReset_userId', { userId })}: ${error.message}`);
    }
  }

  static async resetPassword (userId, password) {
    try {
      const restoredUser = await User.restore(userId);

      restoredUser.password = password;
      restoredUser.lastResetRequest = null;
      restoredUser.resetCode = null;

      return await User.store(restoredUser);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableResetPassword_userId', { userId })}: ${error.message}`);
    }
  }

  static async store (user) {
    try {
      return await Database.storeUser(user);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableStoreUser_userId', { userId: user.id })}: ${error.message}`);
    }
  }

  static async restore (userId) {
    try {
      return await Database.restoreUser(userId);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableRestoreUser_userId', { userId })}: ${error.message}`);
    }
  }

  static async delete (userId) {
    try {
      await Database.deleteUser(userId);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableDeleteUser_userId', { userId })}: ${error.message}`);
    }
  }
}

function generateCode () {
  return crypto.randomBytes(6).readUIntBE(0, 6).toString().slice(0, 6);
}

module.exports = User;
