const httpContext = require('express-http-context'); // must be the first required module

const crypto = require('node:crypto');

const { AuthenticationProvider, Common } = require('../../../lib/glencoe-lib');

const Database = require('../Database');
const I18N = require('../../I18N');

class User {
  constructor (authenticationProvider, email) {
    if (!Object.values(AuthenticationProvider).includes(authenticationProvider)) {
      throw new TypeError(`Unknown authentication provider '${authenticationProvider}'`);
    }
    this.authenticationProvider = authenticationProvider;

    if (typeof email !== 'string' || email.length === 0) {
      throw new TypeError("Argument 'email' must be a non-empty string");
    }
    this.email = email;

    this.id = User.getId(authenticationProvider, email);

    this.password = null;

    this.lastResetRequest = null;
    this.resetCode = null;

    this.activated = false;
    this.activationCode = generateRandomCode();

    this.firstSignIn = null;
    this.lastSignIn = null;

    this.settings = null;
  }

  static async create (user) {
    try {
      return await Database.createUser(user);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableCreateUser_userId', { userId: user.id })}: ${error.message}`);
    }
  }

  static async activate (userId) {
    try {
      const user = await User.restore(userId);

      user.activated = true;
      user.activationCode = null;

      return await User.store(user);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableActivateUser_userId', { userId })}: ${error.message}`);
    }
  }

  static async signin (userId) {
    try {
      const user = await User.restore(userId);

      const now = new Date().toUTCString();
      if (!user.firstSignIn) {
        user.firstSignIn = now;
      }
      user.lastSignIn = now;

      return await User.store(user);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableSignInUser_userId', { userId })}: ${error.message}`);
    }
  }

  static async storeSettings (userId, settings) {
    try {
      const user = await User.restore(userId);

      user.settings = settings;

      return await User.store(user);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableStoreUserSettings_userId', { userId })}: ${error.message}`);
    }
  }

  static async requestResetPassword (userId) {
    try {
      const user = await User.restore(userId);

      user.lastResetRequest = Date.now();
      user.resetCode = generateRandomCode();

      return await User.store(user);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableRequestPasswordReset_userId', { userId })}: ${error.message}`);
    }
  }

  static async resetPassword (userId, password) {
    try {
      const user = await User.restore(userId);

      user.password = password;
      user.lastResetRequest = null;
      user.resetCode = null;

      return await User.store(user);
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

  static async restoreByMail (authenticationProvider, email) {
    const userId = User.getId(authenticationProvider, email);

    try {
      return await Database.restoreUser(userId);
    } catch (error) {
      throw new Error(`${I18N.t(httpContext.get(I18N.CONTEXT), 'UnableRestoreUser_userId', { userId })}: ${error.message}`);
    }
  }

  static getId (authenticationProvider, email) {
    if (!Object.values(AuthenticationProvider).includes(authenticationProvider)) {
      throw new TypeError(`Unknown authentication provider '${authenticationProvider}'`);
    }

    if (typeof email !== 'string' || email.length === 0) {
      throw new TypeError("Argument 'email' must be a non-empty string");
    }

    return `${authenticationProvider}-${Common.hash(email, true)}`;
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

function generateRandomCode () {
  return crypto.randomBytes(6).readUIntBE(0, 6).toString().slice(0, 6);
}

module.exports = User;
