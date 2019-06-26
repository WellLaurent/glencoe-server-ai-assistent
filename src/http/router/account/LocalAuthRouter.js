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
			User.restore(LocalAuthRouter.getIdByEmail(email), (error, user) => {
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

		router.post("/create", (request, response) => {
			let body = request.body;

			if (!body.email) {
				Router.sendError(response, "Property 'email' not found.");
				return;
			}
			if (!body.password) {
				Router.sendError(response, "Property 'password' not found.");
				return;
			}

			let providerSpecificUserId = LocalAuthRouter.getProviderSpecificUserId(body.email);
			let userId = LocalAuthRouter.getIdByEmail(body.email, providerSpecificUserId);

			User.restore(userId, error => {
				if (!error) {
					let message = `Account with e-mail address '${body.email}' already exists`;
					Logger.error(message);
					Router.sendError(response, message);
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
				Router.sendError(response, "Property 'email' not found.");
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
						Router.sendError(response, message);
					}
					else if (user[AuthenticationProvider.LOCAL].activated) {
						let message = `Account with e-mail address '${body.email}' is already activated`;
						Logger.error(message);
						Router.sendError(response, message);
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
				Router.sendError(response, "Property 'email' not found.");
				return;
			}
			if (!body.activationCode) {
				Router.sendError(response, "Property 'activationCode' not found.");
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
					if (user[AuthenticationProvider.LOCAL].activated) {
						let message = `Account with e-mail address '${body.email}' is already activated`;
						Logger.error(message);
						Router.sendError(response, message);
					}
					else {
						if (user.authenticationProvider !== AuthenticationProvider.LOCAL) {
							let message = `Account with e-mail address '${body.email}' is not authenticated by local provider.`;
							Logger.error(message);
							Router.sendError(response, message);
						}
						else if (request.body.activationCode !== user[AuthenticationProvider.LOCAL].activationCode) {
							let message = "Incorrect activation code";
							Logger.error(message);
							Router.sendError(response, message);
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

		/*router.post("/signin", passport.authenticate("local", { failWithError: true }), (request, response) => {	// TODO: failWithError?
			if (request.user) {
				console.dir(request.user);
				//options: this.password = password;
				//this.activated = activated;
				//this.resetCode = resetCode;
				//this.activationCode = activationCode;
				User.login(new User(AuthenticationProvider.LOCAL, LocalAuthRouter.getIdByEmail(email), email, {
					//
				}), error => {
					if (error) {
						Logger.error(`Unable to store authenticated user: ${error.message}`);
						response.json({ success: false });	// TODO: ?
					}
				});

				Logger.success(`Signed in with local user: ${request.user}`);
				response.json({ success: true });	// TODO: ?
			}
		}, (error, request, response, next) => {	// TODO: https://github.com/jaredhanson/passport/issues/458
			response.json({ success: false });
			return next;
		});*/

		/*User.findOne(request.body.email, (error, foundUser) => {
			if (error) {
				Logger.error(`Unable to get user: ${error.message}`);
				sendError(response, error.message);
			}
			else {
				if (foundUser) {	// TODO: own route?
					let generatedSecurityCode = crypto.randomBytes(6).readUIntBE(0, 6).toString().slice(0, 6);
					let timeStamp = new Date();
					var resetCodeData = { securityCode: generatedSecurityCode, timeStamp: timeStamp };

					let updatedData = { _id: request.body.email, resetCode: resetCodeData };

					User.updateResetCode(updatedData, error => {
						if (error) {
							Logger.error(`Unable to update ResetCode: ${error.message}`);
							sendError(response, error.message);
						}
						else {
							sendSecurityCodeMail(request, generatedSecurityCode);
							sendSuccess(response);
						}
					});
				}
			}
		});*/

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
