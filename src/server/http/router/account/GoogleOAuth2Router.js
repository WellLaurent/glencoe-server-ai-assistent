const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;

const AuthenticationProvider = require('../../../../lib/communication/AuthenticationProvider');
const Logger = require('../../../Logger');
const Router = require('../Router');
const User = require('../../../db/dao/User');

const router = Router.create();

router.get('/signin', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/callback', passport.authenticate('google'), Router.createRedirect(Router.WEBAPP_ROUTE));

exports.setup = function (credentials) {
  passport.use(new GoogleStrategy(credentials, (token, refreshToken, profile, done) => {
    User.restore(getUserId(profile), (error, restoredUser) => { // eslint-disable-line consistent-return
      if (error) {
        const newUser = new User(AuthenticationProvider.GOOGLE, profile.id, profile.emails[0].value);
        newUser.activated = true;
        newUser.activationCode = null;

        User.create(newUser, (error, createdUser) => {
          if (error) {
            Logger.error(`Unable to create Google account: ${error.message}`);
            return done(error, null);
          } else {
            Logger.success(`Created Google account: ${createdUser.id}`);
            return signin(createdUser.id, done);
          }
        });
      } else {
        return signin(restoredUser.id, done);
      }
    });
  }));

  return router;
};

function getUserId (profile) {
  return `${AuthenticationProvider.GOOGLE}-${profile.id}`;
}

function signin (userId, done) {
  User.signin(userId, (error, user) => {
    if (error) {
      Logger.error(`Unable to sign in with Google account: ${error.message}`);
      return done(error, null);
    } else {
      Logger.success(`Signed in with Google account: ${user.id}`);
      return done(null, user.id);
    }
  });
}
