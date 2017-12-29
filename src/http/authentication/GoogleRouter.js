const express = require("express");
const GoogleStrategy = require("passport-google-oauth").OAuth2Strategy;
const passport = require("passport");

const HTTPServer = require("../HTTPServer");
const Logger = require("../../Logger");
const User = require("../../db/User");

const CREDENTIALS_DEBUG = {
	clientID: "231114868289-2v9c9gckmfju8tip9749ep93cic1lpv8.apps.googleusercontent.com",
	clientSecret: "oJShDRLKsw4XYwOylj0nvYtJ",
	callbackURL: "http://localhost:8080/auth/google/callback"
};

const CREDENTIALS_RELEASE = {	// TODO: set if not in debug mode
	clientID: "231114868289-hnpbtntr09v42mff427a4bnndvmv20mb.apps.googleusercontent.com",
	clientSecret: "170DNENbARS0SAsna61-LU29",
	callbackURL: "https://glencoe.hochschule-trier.de/auth/google/callback"
};

passport.use(new GoogleStrategy(CREDENTIALS_DEBUG, (token, refreshToken, profile, done) => {
	process.nextTick(() => {
		User.fromGoogleProfile(profile).store(error => {
			if (error) {
				Logger.error(`Unable to store user: ${error.message}`);
			}
		});
		return done(null, profile.id);	// store profile.id in request.user
	});
}));

let router = express.Router();	// eslint-disable-line new-cap

router.get("/signin", passport.authenticate("google", { scope: ["profile", "email"] }));

router.get("/callback", passport.authenticate("google"), (request, response) => {
	if (request.user) {
		Logger.log(`SIGNED IN WITH GOOGLE: ${request.user}`);
	}
	response.redirect(HTTPServer.WEBAPP_ROUTE);
});

module.exports = router;
