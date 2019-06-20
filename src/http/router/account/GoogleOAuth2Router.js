const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;

const AuthenticationProvider = require("glencoe-lib").AuthenticationProvider;

const HTTPServer = require("../../HTTPServer");
const Logger = require("../../../Logger");
const Router = require("../Router");
const User = require("../../../db/dao/User");

class GoogleOAuth2Router extends Router {
	static create(credentials) {
		passport.use(new GoogleStrategy(credentials, (token, refreshToken, profile, done) => {
			User.login(new User(AuthenticationProvider.GOOGLE, profile.id, profile.emails[0].value, {
				displayName: profile.displayName
			}), (error, user) => {
				if (error) {
					Logger.error(`Unable to store authenticated user: ${error.message}`);
					return done(error, null);
				}
				else {
					return done(null, user._id);	// store "google-<profile.id>" in request.user
				}
			});
		}));

		let router = super.create();

		router.get("/signin", passport.authenticate("google", { scope: ["profile", "email"] }));

		router.get("/callback", passport.authenticate("google"), (request, response) => {
			if (request.user) {
				Logger.success(`Signed in with Google: ${request.user}`);
			}
			response.redirect(HTTPServer.WEBAPP_ROUTE);
		});

		return router;
	}
}

module.exports = GoogleOAuth2Router;
