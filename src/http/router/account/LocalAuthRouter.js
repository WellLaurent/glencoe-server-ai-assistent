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

const MAXIMUM_RESET_PASSWORD_REQUEST_AGE = 3;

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
				else if (!user.activated) {
					return done(new Error(`Account with e-mail address '${user.email}' is not activated`), null);
				}
				else if (!bcrypt.compareSync(password, user.password)) {
					return done(new Error("Password mismatch"), null);
				}
				else {
					User.signin(user, (error, user) => {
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
					Logger.error(`Unable to create account: ${message}`);
					Router.sendError(response, message, 409);
				}
				else {
					User.signin(new User(AuthenticationProvider.LOCAL, providerSpecificUserId, body.email, bcrypt.hashSync(body.password)), error => {
						if (error) {
							Logger.error(`Unable to create account: ${error.message}`);
							Router.sendError(response, error.message);
						}
						else {
							Email.sendActivateAccountLink(request, body.email, LocalAuthRouter.generateCode());
							Logger.success(`Created new account: ${userId}`);
							Router.sendSuccess(response);
						}
					});
				}
			});
		});

		router.post("/requestActivation", (request, response) => {
			let body = request.body;

			if (!body.email) {
				Router.sendError(response, "Property 'email' not found.", 400);
				return;
			}

			User.restore(LocalAuthRouter.getIdByEmail(body.email), (error, user) => {
				if (error) {
					let message = `Account with e-mail address '${body.email}' does not exist`;
					Logger.error(`Unable to send activation link: ${message}`);
					Router.sendError(response, message);
				}
				else {
					if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
						let message = `Account ${user._id} is not authenticated by local provider.`;
						Logger.error(`Unable to send activation link: ${message}`);
						Router.sendError(response, message, 409);
					}
					else if (user.activated) {
						let message = `Account with e-mail address '${body.email}' is already activated`;
						Logger.error(`Unable to send activation link: ${message}`);
						Router.sendError(response, message, 409);
					}
					else {
						Email.sendActivateAccountLink(request, body.email, user.activationCode);
						Logger.log(`Sent activation link to '${body.email}'.`);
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

			let userId = LocalAuthRouter.getIdByEmail(body.email);

			User.restore(userId, (error, user) => {
				if (error) {
					let message = `Account with e-mail address '${body.email}' does not exist`;
					Logger.error(`Unable to activate account: ${message}`);
					Router.sendError(response, message, 404);
				}
				else {
					if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
						let message = `Account '${body.email}' is not authenticated by local provider.`;
						Logger.error(`Unable to activate account: ${message}`);
						Router.sendError(response, message, 409);
					}
					else if (user.activated) {
						let message = `Account with e-mail address '${body.email}' is already activated`;
						Logger.error(`Unable to activate account: ${message}`);
						Router.sendError(response, message, 409);
					}
					else if (body.activationCode !== user.activationCode) {
						let message = "Incorrect activation code";
						Logger.error(`Unable to activate account: ${message}`);
						Router.sendError(response, message, 400);
					}
					else {
						User.activate(userId, error => {
							if (error) {
								Logger.error(`Unable to activate account: ${error.message}`);
								Router.sendError(response, error.message);
							}
							else {
								Logger.success(`Activated account: ${userId}`);
								Router.sendSuccess(response);
							}
						});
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

		router.post("/requestResetPassword", (request, response) => {
			let body = request.body;

			if (!body.email) {
				Router.sendError(response, "Property 'email' not found.", 400);
				return;
			}

			let userId = LocalAuthRouter.getIdByEmail(body.email);

			User.restore(userId, (error, user) => {
				if (error) {
					let message = `Account with e-mail address '${body.email}' does not exist`;
					Logger.error(`Unable to send reset link: ${message}`);
					Router.sendError(response, message, 404);
				}
				else {
					if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
						let message = `Account with e-mail address '${body.email}' is not authenticated by local provider.`;
						Logger.error(`Unable to send reset link: ${message}`);
						Router.sendError(response, message, 409);
					}
					else if (!user.activated) {
						let message = `Account with e-mail address '${body.email}' is not activated`;
						Logger.error(`Unable to send reset link: ${message}`);
						Router.sendError(response, message, 409);
					}
					else {
						let resetCode = LocalAuthRouter.generateCode();

						User.requestResetPassword(userId, resetCode, error => {
							if (error) {
								Logger.error(`Unable to send reset link: ${error.message}`);
								Router.sendError(response, error.message);
							}
							else {
								Email.sendResetPasswordLink(request, body.email, resetCode);
								Logger.log(`Sent reset link to '${body.email}'.`);
								Router.sendSuccess(response);
							}
						});
					}
				}
			});
		});

		router.post("/resetPassword", (request, response) => {
			let body = request.body;

			if (!body.email) {
				Router.sendError(response, "Property 'email' not found", 400);
				return;
			}
			if (!body.password) {
				Router.sendError(response, "Property 'password' not found", 400);
				return;
			}
			if (!body.resetCode) {
				Router.sendError(response, "Property 'resetCode' not found", 400);
				return;
			}

			let userId = LocalAuthRouter.getIdByEmail(body.email);

			User.restore(userId, (error, user) => {
				if (error) {
					let message = `Account with e-mail address '${body.email}' does not exist`;
					Logger.error(`Unable ro reset password: ${message}`);
					Router.sendError(response, message, 404);
				}
				else {
					if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
						let message = `Account with e-mail address '${body.email}' is not authenticated by local provider.`;
						Logger.error(`Unable ro reset password: ${message}`);
						Router.sendError(response, message, 409);
					}
					else if (!user.activated) {
						let message = `Account with e-mail address '${body.email}' is not activated`;
						Logger.error(`Unable ro reset password: ${message}`);
						Router.sendError(response, message, 409);
					}
					else if (!user.resetCode) {
						let message = `Account with e-mail address '${body.email}' has not requested to reset password`;
						Logger.error(`Unable ro reset password: ${message}`);
						Router.sendError(response, message, 409);
					}
					else if (body.resetCode !== user.resetCode) {
						let message = "Incorrect reset code";
						Logger.error(`Unable to reset password: ${message}`);
						Router.sendError(response, message, 400);
					}
					else {
						let age = (Date.now() - user.lastResetRequest) / (1000 * 60 * 60);
						console.log(age);	// TODO: remove
						if (age > MAXIMUM_RESET_PASSWORD_REQUEST_AGE) {
							let message = `Request to reset password must not be older than ${MAXIMUM_RESET_PASSWORD_REQUEST_AGE} hours`;
							Logger.error(`Unable to reset password: ${message}`);
							Router.sendError(response, message, 400);
						}
						else {
							User.resetPassword(userId, bcrypt.hashSync(body.password), error => {
								if (error) {
									Logger.error(`Unable reset password: ${error.message}`);
									Router.sendError(response, error.message);
								}
								else {
									Logger.success(`Resetted password for account '${body.email}'.`);
									Router.sendSuccess(response);
								}
							});
						}
					}
				}
			});
		});

		return router;
	}

	static getIdByEmail(email, providerSpecificUserId = LocalAuthRouter.getProviderSpecificUserId(email)) {
		return `${AuthenticationProvider.LOCAL}-${providerSpecificUserId}`;
	}

	static getProviderSpecificUserId(email) {
		return Common.hash(email, true);	// use hashed email as provider-specific user id to get rid of chars that couchdb does not like
	}

	static generateCode() {
		return crypto.randomBytes(6).readUIntBE(0, 6).toString().slice(0, 6);
	}
}

module.exports = LocalAuthRouter;
