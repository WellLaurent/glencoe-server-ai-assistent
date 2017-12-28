const express = require("express");
const GoogleStrategy = require("passport-google-oauth").OAuth2Strategy;
const passport = require("passport");

const User = require("./User");
const HTTPServer = require("../HTTPServer");
const Logger = require("../../Logger");

const CREDENTIALS_DEBUG = {
	clientID: "231114868289-2v9c9gckmfju8tip9749ep93cic1lpv8.apps.googleusercontent.com",
	clientSecret: "oJShDRLKsw4XYwOylj0nvYtJ",
	callbackURL: "http://localhost:8080/auth/google/callback"
};

const CREDENTIALS_RELEASE = {
	clientID: "231114868289-hnpbtntr09v42mff427a4bnndvmv20mb.apps.googleusercontent.com",
	clientSecret: "170DNENbARS0SAsna61-LU29",
	callbackURL: "https://glencoe.hochschule-trier.de/auth/google/callback"
};

passport.use(new GoogleStrategy(HTTPServer.isDebugMode() ? CREDENTIALS_DEBUG : CREDENTIALS_RELEASE, (token, refreshToken, profile, done) => {
	process.nextTick(() => {
		return done(null, findOrCreateUser(profile));
	});
}));

function findOrCreateUser(profile) {
	let user = User.findById(profile.id);
	if (!user) {
		user = User.fromGoogleProfile(profile);
		user.store();
	}
	return user;
}

let router = express.Router();	// eslint-disable-line new-cap

// redirect to google to sign in
router.get("/signin", passport.authenticate("google", { scope: ["profile", "email"] }));

// callback after google has authenticated the user
router.get("/callback", passport.authenticate("google"), (request, response) => {
	if (request.user) {
		Logger.log(`SIGNIN: GOOGLE\t${request.user.id} / ${request.user.name} / ${request.user.email}`);
	}
	response.redirect(HTTPServer.WEBAPP_ROUTE);
});

module.exports = router;
