const bcrypt = require('bcryptjs');
const LocalStrategy = require('passport-local').Strategy;
const passport = require('passport');

const { AuthenticationProvider } = require('../../../../lib/glencoe-lib');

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

  try {
    const restoredUser = await User.restoreByMail(AuthenticationProvider.LOCAL, body.email);
    if (restoredUser) {
      Logger.error(`Unable to create local account: ${I18N.td('AccountAlreadyExists_email', { email: body.email })}`);
      body.message = I18N.t(request, 'AccountAlreadyExists_email', { email: body.email });
      Router.send(response, body, 400);
      return;
    }

    const user = new User(AuthenticationProvider.LOCAL, body.email);
    const salt = await bcrypt.genSalt(PASSWORD_HASH_SALT_LENGTH);
    user.password = await bcrypt.hash(body.password, salt);

    await User.create(user);
    Logger.success(`Created local account: ${user.id}`);

    await sendActivateAccountLink(request, body.email, user.activationCode);

    Router.send(response);
  } catch (error) {
    Logger.error(`Unable to create local account: ${error.message}`);
    body.message = error.message;
    Router.send(response, body, 500);
  }
});

router.post('/requestActivation', async (request, response) => {
  const body = request.body;

  if (!body.email) {
    body.message = "Property 'email' not found";
    Router.send(response, body, 400);
    return;
  }

  try {
    const user = await User.restoreByMail(AuthenticationProvider.LOCAL, body.email);

    if (!user) {
      Logger.error(`Unable to request activation: ${I18N.td('AccountDoesNotExist_email', { email: body.email })}`);
      body.message = I18N.t(request, 'AccountDoesNotExist_email', { email: body.email });
      Router.send(response, body, 400);
    } else if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
      Logger.error(`Unable to request activation: ${I18N.td('AccountNotLocal')}`);
      body.message = I18N.t(request, 'AccountNotLocal');
      Router.send(response, body, 400);
    } else if (user.activated) {
      Logger.error(`Unable to request activation: ${I18N.td('AccountAlreadyActivated')}`);
      body.message = I18N.t(request, 'AccountAlreadyActivated');
      Router.send(response, body, 400);
    } else {
      await sendActivateAccountLink(request, body.email, user.activationCode);
    }
  } catch (error) {
    Logger.error(`Unable to request activation: ${error.message}`);
    body.message = error.message;
    Router.send(response, body, 500);
  }
});

async function sendActivateAccountLink (request, email, activationCode) {
  try {
    await Email.sendActivateAccountLink(request, email, activationCode);
    Logger.log(`Sent activation link to '${email}'`);
  } catch (error) {
    throw new Error(`Unable to send activation link: ${error.message}`);
  }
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

  try {
    const user = await User.restoreByMail(AuthenticationProvider.LOCAL, body.email);

    if (!user) {
      Logger.error(`Unable to activate local account: ${I18N.td('AccountDoesNotExist_email', { email: body.email })}`);
      body.message = I18N.t(request, 'AccountDoesNotExist_email', { email: body.email });
      Router.send(response, body, 400);
    } else if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
      Logger.error(`Unable to activate local account: ${I18N.td('AccountNotLocal')}`);
      body.message = I18N.t(request, 'AccountNotLocal');
      Router.send(response, body, 400);
    } else if (user.activated) {
      Logger.error(`Unable to activate local account: ${I18N.td('AccountAlreadyActivated')}`);
      body.message = I18N.t(request, 'AccountAlreadyActivated');
      Router.send(response, body, 400);
    } else if (user.activationCode !== body.activationCode) {
      Logger.error(`Unable to activate local account: ${I18N.td('IncorrectActivationCode')}`);
      body.message = I18N.t(request, 'IncorrectActivationCode');
      Router.send(response, body, 400);
    } else {
      await User.activate(user.id);
      Logger.success(`Activated local account: ${user.id}`);
      Router.send(response);
    }
  } catch (error) {
    Logger.error(`Unable to activate local account: ${error.message}`);
    body.message = error.message;
    Router.send(response, body, 500);
  }
});

router.post('/signin', (request, response) => {
  passport.authenticate('local', (error, userId) => {
    if (error) {
      Logger.error(`Unable to sign in with local account: ${I18N.td(error.message, error.values)}`);
      Router.send(response, { message: I18N.t(request, error.message, error.values) }, 500);
    } else {
      request.login(userId, error => {
        if (error) {
          Logger.error(`Unable to sign in with local account: ${error.message}`);
          Router.send(response, { message: error.message }, 500);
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

  try {
    const user = await User.restoreByMail(AuthenticationProvider.LOCAL, body.email);

    if (!user) {
      Logger.error(`Unable to send reset link: ${I18N.td('AccountDoesNotExist_email', { email: body.email })}`);
      body.message = I18N.t(request, 'AccountDoesNotExist_email', { email: body.email });
      Router.send(response, body, 400);
    } else if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
      Logger.error(`Unable to send reset link: ${I18N.td('AccountNotLocal')}`);
      body.message = I18N.t(request, 'AccountNotLocal');
      Router.send(response, body, 400);
    } else if (!user.activated) {
      Logger.error(`Unable to send reset link: ${I18N.td('AccountNotActivated')}`);
      body.message = I18N.t(request, 'AccountNotActivated');
      Router.send(response, body, 400);
    } else {
      const updatedUser = await User.requestResetPassword(user.id);

      await sendResetPasswordLink(request, body.email, updatedUser.resetCode);

      Router.send(response);
    }
  } catch (error) {
    Logger.error(`Unable to send reset link: ${error.message}`);
    body.message = error.message;
    Router.send(response, body, 500);
  }
});

async function sendResetPasswordLink (request, email, resetCode) {
  try {
    await Email.sendResetPasswordLink(request, email, resetCode);
    Logger.log(`Sent reset link to '${email}'`);
  } catch (error) {
    throw new Error(`Unable to send reset link: ${error.message}`);
  }
}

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

  try {
    const user = await User.restoreByMail(AuthenticationProvider.LOCAL, body.email);

    if (!user) {
      Logger.error(`Unable ro reset password: ${I18N.td('AccountDoesNotExist_email', { email: body.email })}`);
      body.message = I18N.t(request, 'AccountDoesNotExist_email', { email: body.email });
      Router.send(response, body, 400);
    } else if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
      Logger.error(`Unable ro reset password: ${I18N.td('AccountNotLocal')}`);
      body.message = I18N.t(request, 'AccountNotLocal');
      Router.send(response, body, 400);
    } else if (!user.activated) {
      Logger.error(`Unable ro reset password: ${I18N.td('AccountNotActivated')}`);
      body.message = I18N.t(request, 'AccountNotActivated');
      Router.send(response, body, 400);
    } else if (!user.resetCode) {
      Logger.error(`Unable ro reset password: ${I18N.td('ResetPasswordNotRequested')}`);
      body.message = I18N.t(request, 'ResetPasswordNotRequested');
      Router.send(response, body, 400);
    } else if (user.resetCode !== body.resetCode) {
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
        const salt = await bcrypt.genSalt(PASSWORD_HASH_SALT_LENGTH);
        const password = await bcrypt.hash(body.password, salt);

        await User.resetPassword(user.id, password);
        Logger.success(`Resetted password for account '${user.id}'`);
        Router.send(response);
      }
    }
  } catch (error) {
    Logger.error(`Unable to reset password: ${error.message}`);
    body.message = error.message;
    Router.send(response, body, 500);
  }
});

module.exports = router;

passport.use(new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
  try {
    const user = await User.restoreByMail(AuthenticationProvider.LOCAL, email);

    if (!user) {
      return done(new AuthError('AccountDoesNotExist_email', { email }), null);
    } else if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
      return done(new AuthError('AccountNotLocal'), null);
    } else if (!user.activated) {
      return done(new AuthError('AccountNotActivated'), null);
    } else {
      try {
        const result = await bcrypt.compare(password, user.password);
        if (result) {
          await User.signin(user.id);
          return done(null, user.id);
        } else {
          return done(new AuthError('AccountDoesNotExistOrPasswordMismatch_email', { email }), null);
        }
      } catch (error) {
        return done(new AuthError(`Unable to authenticate: ${error.message}`), null);
      }
    }
  } catch (error) {
    return done(new AuthError(`Unable to authenticate: ${error.message}`), null);
  }
}));

class AuthError extends Error {
  constructor (i18nArg, values) {
    super(i18nArg);

    this.values = values;
  }
}
