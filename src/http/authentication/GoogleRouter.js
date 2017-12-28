const express = require("express");
const GoogleStrategy = require("passport-google-oauth").OAuth2Strategy;
const passport = require("passport");

const User = require("./User");
const HTTPServer = require("../HTTPServer");
const Logger = require("../../Logger");

const GOOGLE_CREDENTIALS = {	// TODO: update
	clientID: "858657648773-bou9v00vg1gsqhe6vh1o22cvd8niu1j3.apps.googleusercontent.com",
	clientSecret: "8cWNIAIKaMplqsKa-zHAQDPh",
	callbackURL: "http://localhost:8080/auth/google/callback"	// TODO: runtime
};

passport.use(new GoogleStrategy(GOOGLE_CREDENTIALS, (token, refreshToken, profile, done) => {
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
