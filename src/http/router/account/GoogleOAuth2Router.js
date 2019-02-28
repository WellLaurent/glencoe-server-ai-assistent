const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;

const Router = require("../Router");
const HTTPServer = require("../../HTTPServer");
const Logger = require("../../../Logger");
const User = require("../../../db/dao/User");

class GoogleOAuth2Router extends Router {
	static create(credentials) {
		credentials.userProfileURL = "https://www.googleapis.com/oauth2/v3/userinfo";	// TODO: Hotfix as suggested in https://github.com/jaredhanson/passport-google-oauth2/pull/51 to fix hhttps://github.com/jaredhanson/passport-google-oauth2/issues/50

		passport.use(new GoogleStrategy(credentials, (token, refreshToken, profile, done) => {
			User.login(new User(profile.id, profile.displayName, profile.emails[0].value), error => {
				if (error) {
					Logger.error(`Unable to store authenticated user: ${error.message}`);
					return done(error, null);
				}
				else {
					return done(null, profile.id);	// store profile.id in request.user
				}
			}, true);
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
