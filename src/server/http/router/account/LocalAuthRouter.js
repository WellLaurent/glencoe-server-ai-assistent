const httpContext = require('express-http-context'); // must be the first required module

const bcrypt = require('bcryptjs');
const LocalStrategy = require('passport-local').Strategy;
const passport = require('passport');

const glencoe = require('../../../../lib/glencoe-lib');
const AuthenticationProvider = glencoe.AuthenticationProvider;
const Common = glencoe.Common;

const I18N = require('../../../I18N');
const Email = require('../../../Email');
const Logger = require('../../../Logger');
const Router = require('../Router');
const User = require('../../../db/dao/User');

const MAXIMUM_RESET_PASSWORD_REQUEST_AGE = 3; // in hours
const PASSWORD_HASH_SALT_LENGTH = 10;

const router = Router.create();

router.post('/create', async (request, response) => {
  const body = request.body;

  if (!body.email) {
    body.message = "Property 'email' not found";
    Router.send(response, body, 400);
    return;
  }
  if (!body.password) {
    body.message = "Property 'password' not found";
    Router.send(response, body, 400);
    return;
  }

  const providerSpecificUserId = getProviderSpecificUserId(body.email);
  const userId = getIdByEmail(body.email, providerSpecificUserId);

  bcrypt.hash(body.password, PASSWORD_HASH_SALT_LENGTH, async (error, hash) => {
    if (error) {
      Logger.error(`Unable to create local account: ${error.message}`);
      body.message = error.message;
      Router.send(response, body, 500);
    } else {
      const user = new User(AuthenticationProvider.LOCAL, providerSpecificUserId, body.email);
      user.password = hash;
      user.activated = false;

      try {
        await User.create(user);
        Logger.success(`Created local account: ${userId}`);
        sendActivateAccountLink(request, response, body, user.activationCode);
      } catch (error) {
        Logger.error(`Unable to create local account: ${error.message}`);
        body.message = error.message;
        Router.send(response, body, 500);
      }
    }
  });
});

router.post('/requestActivation', async (request, response) => {
  const body = request.body;

  if (!body.email) {
    body.message = "Property 'email' not found";
    Router.send(response, body, 400);
    return;
  }

  try {
    const user = await User.restore(getIdByEmail(body.email));

    if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
      Logger.error(`Unable to send activation link: ${I18N.td('AccountNotLocal')}`);
      body.message = I18N.t(request, 'AccountNotLocal');
      Router.send(response, body, 409);
    } else if (user.activated) {
      Logger.error(`Unable to send activation link: ${I18N.td('AccountAlreadyActivated')}`);
      body.message = I18N.t(request, 'AccountAlreadyActivated');
      Router.send(response, body, 409);
    } else {
      sendActivateAccountLink(request, response, body, user.activationCode);
    }
  } catch {
    Logger.error(`Unable to send activation link: ${I18N.td('AccountDoesNotExist_email', { email: body.email })}`);
    body.message = I18N.t(request, 'AccountDoesNotExist_email', { email: body.email });
    Router.send(response, body, 404);
  }
});

function sendActivateAccountLink (request, response, body, activationCode) {
  Email.sendActivateAccountLink(request, body.email, activationCode, error => {
    if (error) {
      Logger.error(`Unable to send activation link: ${error.message}`);
      body.message = error.message;
      Router.send(response, body, 500);
    } else {
      Logger.log(`Sent activation link to '${body.email}'`);
      Router.send(response);
    }
  });
}

router.post('/activate', async (request, response) => {
  const body = request.body;

  if (!body.email) {
    body.message = "Property 'email' not found";
    Router.send(response, body, 400);
    return;
  }
  if (!body.activationCode) {
    body.message = "Property 'activationCode' not found";
    Router.send(response, body, 400);
    return;
  }

  const userId = getIdByEmail(body.email);

  try {
    const user = await User.restore(userId);

    if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
      Logger.error(`Unable to activate local account: ${I18N.td('AccountNotLocal')}`);
      body.message = I18N.t(request, 'AccountNotLocal');
      Router.send(response, body, 409);
    } else if (user.activated) {
      Logger.error(`Unable to activate local account: ${I18N.td('AccountAlreadyActivated')}`);
      body.message = I18N.t(request, 'AccountAlreadyActivated');
      Router.send(response, body, 409);
    } else if (body.activationCode !== user.activationCode) {
      Logger.error(`Unable to activate local account: ${I18N.td('IncorrectActivationCode')}`);
      body.message = I18N.t(request, 'IncorrectActivationCode');
      Router.send(response, body, 400);
    } else {
      try {
        await User.activate(userId);
        Logger.success(`Activated local account: ${userId}`);
        Router.send(response);
      } catch (error) {
        Logger.error(`Unable to activate local account: ${error.message}`);
        body.message = error.message;
        Router.send(response, body, 500);
      }
    }
  } catch {
    Logger.error(`Unable to activate local account: ${I18N.td('AccountDoesNotExist_email', { email: body.email })}`);
    body.message = I18N.t(request, 'AccountDoesNotExist_email', { email: body.email });
    Router.send(response, body, 404);
  }
});

router.post('/signin', (request, response) => {
  passport.authenticate('local', (error, userId) => {
    if (error) {
      Logger.error(`Unable to sign in with local account: ${error.message}`);
      Router.send(response, new Error(error.message), 500);
    } else {
      request.logIn(userId, error => {
        if (error) {
          Logger.error(`Unable to sign in with local account: ${error.message}`);
          Router.send(response, new Error(error.message), 500);
        } else {
          Logger.success(`Signed in with local account: ${userId}`);
          Router.send(response);
        }
      });
    }
  })(request, response);
});

router.post('/requestResetPassword', async (request, response) => {
  const body = request.body;

  if (!body.email) {
    body.message = "Property 'email' not found";
    Router.send(response, body, 400);
    return;
  }

  const userId = getIdByEmail(body.email);

  try {
    const user = await User.restore(userId);

    if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
      Logger.error(`Unable to send reset link: ${I18N.td('AccountNotLocal')}`);
      body.message = I18N.t(request, 'AccountNotLocal');
      Router.send(response, body, 409);
    } else if (!user.activated) {
      Logger.error(`Unable to send reset link: ${I18N.td('AccountNotActivated')}`);
      body.message = I18N.t(request, 'AccountNotActivated');
      Router.send(response, body, 409);
    } else {
      try {
        const user = await User.requestResetPassword(userId);

        Email.sendResetPasswordLink(request, body.email, user.resetCode, error => {
          if (error) {
            Logger.error(`Unable to send reset link: ${error.message}`);
            body.message = error.message;
            Router.send(response, body, 500);
          } else {
            Logger.log(`Sent reset link to '${body.email}'`);
            Router.send(response);
          }
        });
      } catch (error) {
        Logger.error(`Unable to send reset link: ${error.message}`);
        body.message = error.message;
        Router.send(response, body, 500);
      }
    }
  } catch {
    Logger.error(`Unable to send reset link: ${I18N.td('AccountDoesNotExist_email', { email: body.email })}`);
    body.message = I18N.t(request, 'AccountDoesNotExist_email', { email: body.email });
    Router.send(response, body, 404);
  }
});

router.post('/resetPassword', async (request, response) => {
  const body = request.body;

  if (!body.email) {
    body.message = "Property 'email' not found";
    Router.send(response, body, 400);
    return;
  }
  if (!body.password) {
    body.message = "Property 'password' not found";
    Router.send(response, body, 400);
    return;
  }
  if (!body.resetCode) {
    body.message = "Property 'resetCode' not found";
    Router.send(response, body, 400);
    return;
  }

  const userId = getIdByEmail(body.email);

  try {
    const user = await User.restore(userId);

    if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
      Logger.error(`Unable ro reset password: ${I18N.td('AccountNotLocal')}`);
      body.message = I18N.t(request, 'AccountNotLocal');
      Router.send(response, body, 409);
    } else if (!user.activated) {
      Logger.error(`Unable ro reset password: ${I18N.td('AccountNotActivated')}`);
      body.message = I18N.t(request, 'AccountNotActivated');
      Router.send(response, body, 409);
    } else if (!user.resetCode) {
      Logger.error(`Unable ro reset password: ${I18N.td('ResetPasswordNotRequested')}`);
      body.message = I18N.t(request, 'ResetPasswordNotRequested');
      Router.send(response, body, 409);
    } else if (body.resetCode !== user.resetCode) {
      Logger.error(`Unable to reset password: ${I18N.td('IncorrectResetCode')}`);
      body.message = I18N.t(request, 'IncorrectResetCode');
      Router.send(response, body, 400);
    } else {
      const age = (Date.now() - user.lastResetRequest) / (1000 * 60 * 60);
      if (age > MAXIMUM_RESET_PASSWORD_REQUEST_AGE) {
        Logger.error(`Unable to reset password: ${I18N.td('ResetRequestTooOld_maxAge', { maxAge: MAXIMUM_RESET_PASSWORD_REQUEST_AGE })}`);
        body.message = I18N.t(request, 'ResetRequestTooOld_maxAge', { maxAge: MAXIMUM_RESET_PASSWORD_REQUEST_AGE });
        Router.send(response, body, 400);
      } else {
        bcrypt.hash(body.password, PASSWORD_HASH_SALT_LENGTH, async (error, hash) => {
          if (error) {
            Logger.error(`Unable to reset password: ${error.message}`);
            body.message = error.message;
            Router.send(response, body, 500);
          } else {
            try {
              await User.resetPassword(userId, hash);
              Logger.success(`Resetted password for account '${user.id}'`);
              Router.send(response);
            } catch (error) {
              Logger.error(`Unable to reset password: ${error.message}`);
              body.message = error.message;
              Router.send(response, body, 500);
            }
          }
        });
      }
    }
  } catch {
    Logger.error(`Unable ro reset password: ${I18N.td('AccountDoesNotExist_email', { email: body.email })}`);
    body.message = I18N.t(request, 'AccountDoesNotExist_email', { email: body.email });
    Router.send(response, body, 404);
  }
});

module.exports = router;

passport.use(new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
  const userLocale = httpContext.get(I18N.CONTEXT);

  try {
    const user = await User.restore(getIdByEmail(email));

    if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
      return done(new Error(I18N.t(userLocale, 'AccountNotLocal'), null));
    } else if (!user.activated) {
      return done(new Error(I18N.t(userLocale, 'AccountNotActivated')), null);
    } else {
      bcrypt.compare(password, user.password, async (error, result) => {
        if (error) {
          return done(error, null);
        } else if (!result) {
          return done(new Error(I18N.t(userLocale, 'AccountDoesNotExistOrPasswordMismatch_email', { email })), null);
        } else {
          try {
            await User.signin(user.id);
            return done(null, user.id);
          } catch (error) {
            return done(error, null);
          }
        }
      });
    }
  } catch {
    return done(new Error(I18N.t(userLocale, 'AccountDoesNotExistOrPasswordMismatch_email', { email })), null);
  }
}));

function getIdByEmail (email, providerSpecificUserId = getProviderSpecificUserId(email)) {
  return `${AuthenticationProvider.LOCAL}-${providerSpecificUserId}`;
}

function getProviderSpecificUserId (email) {
  return Common.hash(email, true); // use hashed email as provider-specific user id to get rid of chars that couchdb does not like
}
