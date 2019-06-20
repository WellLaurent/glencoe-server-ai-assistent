const bcrypt = require("bcryptjs");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;

const glencoe = require("glencoe-lib");
const AuthenticationProvider = glencoe.AuthenticationProvider;
const Common = glencoe.Common;

const Logger = require("../../../Logger");
const Router = require("../Router");
const User = require("../../../db/dao/User");

class LocalAuthRouter extends Router {
	static create() {
		passport.use(new LocalStrategy({ usernameField: "email" }, (email, password, done) => {
			User.restore(LocalAuthRouter.getIdByEmail(email), (error, user) => {	// use hashed email as provider-specific user id to get rid of chars that couchdb does not like
				if (error) {
					Logger.error(`Unable to authenticate user: ${error.message}`);
					return done(error, null);
				}
				else if (!bcrypt.compareSync(password, user[user.authenticationProvider].password)) {
					let error = new Error("Unable to authenticate user: Password mismatch");
					Logger.error(error.message);
					return done(error, null);
				}
				else {
					return done(null, user._id);	// store user id in request.user
				}
			});
		}));

		let router = super.create();

		router.post("/signin", passport.authenticate("local", { failWithError: true }), (request, response) => {	// TODO: failWithError?
			if (request.user) {
				console.dir(request.user);
				/* options: this.password = password;
				this.activated = activated;
				this.resetCode = resetCode;
				this.activationCode = activationCode;
				*/
				/*User.login(new User(AuthenticationProvider.LOCAL, LocalAuthRouter.getIdByEmail(email), email, {

				}), error => {
					if (error) {
						Logger.error(`Unable to store authenticated user: ${error.message}`);
						response.json({ success: false });	// TODO: ?
					}
				});

				Logger.success(`Signed in with local user: ${request.user}`);
				response.json({ success: true });	// TODO: ?*/
			}
		}/*,
		(error, request, response, next) => {	// TODO: https://github.com/jaredhanson/passport/issues/458
			response.json({ success: false });
			return next;
		}*/
		);

		return router;
	}

	static getIdByEmail(email) {
		return `local-${Common.hash(email, true)}`;
	}
}

module.exports = LocalAuthRouter;
