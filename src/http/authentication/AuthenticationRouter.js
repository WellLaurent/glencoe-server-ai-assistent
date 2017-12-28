const express = require("express");
const GoogleStrategy = require("passport-google-oauth").OAuth2Strategy;
const passport = require("passport");

const Users = require("./Users");
const HTTPServer = require("../HTTPServer");

const GOOGLE_CREDENTIALS = {	// TODO: update
	clientID: "858657648773-bou9v00vg1gsqhe6vh1o22cvd8niu1j3.apps.googleusercontent.com",
	clientSecret: "8cWNIAIKaMplqsKa-zHAQDPh",
	callbackURL: "http://localhost:8080/auth/google/callback"
};

passport.use(new GoogleStrategy(GOOGLE_CREDENTIALS, (token, refreshToken, profile, done) => {
	process.nextTick(() => {
		let user = Users.get(profile.id);

		if (!user) {
			user = {
				id: profile.id,
				name: profile.displayName,
				email: profile.emails[0].value
			};
			Users.add(profile.id, user);
		}

		return done(null, user);
	});
}));

let router = express.Router();	// eslint-disable-line new-cap

// redirect to google to sign in
router.get("/signin", passport.authenticate("google", { scope: ["profile", "email"] }));

// callback after google has authenticated the user
router.get("/signin/callback", passport.authenticate("google", {
	successRedirect: HTTPServer.WEBAPP_ROUTE,	// TODO: profile?
	failureRedirect: HTTPServer.WEBAPP_ROUTE	// TODO: message?
}));

router.get("/profile", checkAuthentication, (request, response) => {
	response.json(request.user);
});

router.delete("profile", checkAuthentication, (request, response) => {
	// TODO: delete everything
});

function checkAuthentication(request, response, next) {
	if (request.isAuthenticated()) {
		next();
	}
	else {
		response.sendStatus(401);
	}
}

router.get("/signoff", request => {
	request.logout();
	request.redirect(HTTPServer.WEBAPP_ROUTE);
});

module.exports = router;
