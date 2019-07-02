const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;

const AuthenticationProvider = require("glencoe-lib").AuthenticationProvider;

const Logger = require("../../../Logger");
const Router = require("../Router");
const User = require("../../../db/dao/User");

let router = Router.create(false);

router.get("/signin", passport.authenticate("google", { scope: ["profile", "email"] }));

router.get("/callback", passport.authenticate("google"), (request, response) => {
	response.redirect(Router.WEBAPP_ROUTE);
});

exports.setup = function (credentials) {
	passport.use(new GoogleStrategy(credentials, (token, refreshToken, profile, done) => {
		User.restore(getIdByProfile(profile), (error, user) => {	// eslint-disable-line consistent-return
			if (error) {
				User.create(new User(AuthenticationProvider.GOOGLE, profile.id, profile.emails[0].value, null, {
					displayName: profile.displayName
				}), (error, user) => {
					if (error) {
						Logger.error(`Unable to create Google account: ${error.message}`);
						return done(error, null);
					}
					else {
						Logger.success(`Created Google account: ${user._id}`);
						return signin(user._id, done);
					}
				});
			}
			else {
				return signin(user._id, done);
			}
		});
	}));

	return router;
};

function getIdByProfile(profile) {
	return `${AuthenticationProvider.GOOGLE}-${profile.id}`;
}

function signin(id, done) {
	User.signin(id, (error, user) => {
		if (error) {
			Logger.error(`Unable to sign in with Google account: ${error.message}`);
			return done(error, null);
		}
		else {
			Logger.success(`Signed in with Google account: ${user._id}`);
			return done(null, user._id);
		}
	});
}
