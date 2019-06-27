const crypto = require("crypto");

const bcrypt = require("bcryptjs");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;

const glencoe = require("glencoe-lib");
const AuthenticationProvider = glencoe.AuthenticationProvider;
const Common = glencoe.Common;

const Email = require("../../../Email");
const Logger = require("../../../Logger");
const Router = require("../Router");
const User = require("../../../db/dao/User");

class LocalAuthRouter extends Router {
	static create() {
		passport.use(new LocalStrategy({ usernameField: "email" }, (email, password, done) => {
			User.restore(LocalAuthRouter.getIdByEmail(email), (error, user) => {	// eslint-disable-line consistent-return
				if (error) {
					return done(error, null);
				}
				else if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
					return done(new Error(`Account with e-mail address '${user.email}' is not authenticated by local provider.`), null);
				}
				else if (!user[user.authenticationProvider].activated) {
					return done(new Error(`Account with e-mail address '${user.email}' is not activated`), null);
				}
				else if (!bcrypt.compareSync(password, user[user.authenticationProvider].password)) {
					return done(new Error("Password mismatch"), null);
				}
				else {
					User.login(user, (error, user) => {
						if (error) {
							return done(error, null);
						}
						else {
							return done(null, user._id);
						}
					});
				}
			});
		}));

		let router = super.create();

		router.post("/create", (request, response) => {
			let body = request.body;

			if (!body.email) {
				Router.sendError(response, "Property 'email' not found", 400);
				return;
			}
			if (!body.password) {
				Router.sendError(response, "Property 'password' not found", 400);
				return;
			}

			let providerSpecificUserId = LocalAuthRouter.getProviderSpecificUserId(body.email);
			let userId = LocalAuthRouter.getIdByEmail(body.email, providerSpecificUserId);

			User.restore(userId, error => {
				if (!error) {
					let message = `Account with e-mail address '${body.email}' already exists`;
					Logger.error(message);
					Router.sendError(response, message, 409);
				}
				else {
					let activationCode = crypto.randomBytes(6).readUIntBE(0, 6).toString().slice(0, 6);

					User.login(new User(AuthenticationProvider.LOCAL, providerSpecificUserId, body.email, {
						password: bcrypt.hashSync(body.password),
						resetCode: null,
						activated: false,
						activationCode
					}), error => {
						if (error) {
							Logger.error(error.message);
							Router.sendError(response, error.message);
						}
						else {
							Email.sendConfirmationMail(request, body.email, activationCode);
							Logger.success(`Created new account: ${userId}`);
							Router.sendSuccess(response);
						}
					});
				}
			});
		});

		router.post("/sendConfirmation", (request, response) => {
			let body = request.body;

			if (!body.email) {
				Router.sendError(response, "Property 'email' not found.", 400);
				return;
			}

			let providerSpecificUserId = LocalAuthRouter.getProviderSpecificUserId(body.email);
			let userId = LocalAuthRouter.getIdByEmail(body.email, providerSpecificUserId);

			User.restore(userId, (error, user) => {
				if (error) {
					let message = `Account with e-mail address '${body.email}' does not exist`;
					Logger.error(message);
					Router.sendError(response, message);
				}
				else {
					if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
						let message = `Account with e-mail address '${body.email}' is not authenticated by local provider.`;
						Logger.error(message);
						Router.sendError(response, message, 409);
					}
					else if (user[AuthenticationProvider.LOCAL].activated) {
						let message = `Account with e-mail address '${body.email}' is already activated`;
						Logger.error(message);
						Router.sendError(response, message, 409);
					}
					else {
						Email.sendConfirmationMail(request, body.email, user[AuthenticationProvider.LOCAL].activationCode);
						Router.sendSuccess(response);
					}
				}
			});
		});

		router.post("/activate", (request, response) => {
			let body = request.body;

			if (!body.email) {
				Router.sendError(response, "Property 'email' not found.", 400);
				return;
			}
			if (!body.activationCode) {
				Router.sendError(response, "Property 'activationCode' not found.", 400);
				return;
			}

			let providerSpecificUserId = LocalAuthRouter.getProviderSpecificUserId(body.email);
			let userId = LocalAuthRouter.getIdByEmail(body.email, providerSpecificUserId);

			User.restore(userId, (error, user) => {
				if (error) {
					let message = `Account with e-mail address '${body.email}' does not exist`;
					Logger.error(message);
					Router.sendError(response, message, 404);
				}
				else {
					if (user[AuthenticationProvider.LOCAL].activated) {
						let message = `Account with e-mail address '${body.email}' is already activated`;
						Logger.error(message);
						Router.sendError(response, message, 409);
					}
					else {
						if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
							let message = `Account with e-mail address '${body.email}' is not authenticated by local provider.`;
							Logger.error(message);
							Router.sendError(response, message, 409);
						}
						else if (request.body.activationCode !== user[AuthenticationProvider.LOCAL].activationCode) {
							let message = "Incorrect activation code";
							Logger.error(message);
							Router.sendError(response, message, 400);
						}
						else {
							User.activate(userId, error => {
								if (error) {
									Logger.error(error.message);
									Router.sendError(response, error.message);
								}
								else {
									Router.sendSuccess(response);
								}
							});
						}
					}
				}
			});
		});

		router.post("/signin", (request, response) => {
			passport.authenticate("local", (error, user) => {
				if (error) {
					Logger.error(`Unable to sign in local user: ${error.message}`);
					Router.sendError(response, error.message, 401);
				}
				else {
					request.logIn(user, error => {
						if (error) {
							Logger.error(`Unable to sign in local user: ${error.message}`);
							Router.sendError(response, error.message);
						}
						else {
							Logger.success(`Signed in with local user: ${user}`);
							Router.sendSuccess(response);
						}
					});
				}
			})(request, response);
		});

		return router;
	}

	static getIdByEmail(email, providerSpecificUserId = LocalAuthRouter.getProviderSpecificUserId(email)) {
		return `${AuthenticationProvider.LOCAL}-${providerSpecificUserId}`;
	}

	static getProviderSpecificUserId(email) {
		return Common.hash(email, true);	// use hashed email as provider-specific user id to get rid of chars that couchdb does not like
	}
}

module.exports = LocalAuthRouter;
