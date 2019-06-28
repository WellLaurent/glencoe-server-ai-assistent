const bodyParser = require("body-parser");

const AuthenticationProvider = require("glencoe-lib").AuthenticationProvider;

const FeatureModel = require("../../../db/dao/FeatureModel");
const GoogleOAuth2Router = require("./GoogleOAuth2Router");
const HTTPServer = require("../../HTTPServer");
const LocalAuthRouter = require("./LocalAuthRouter");
const Logger = require("../../../Logger");
const Router = require("../Router");
const User = require("../../../db/dao/User");

class AccountRouter extends Router {
	static create(oAuthConfiguration) {
		let router = super.create();

		router.use(bodyParser.json({ limit: HTTPServer.PAYLOAD_MAX_BYTES }));

		router.use("/local", LocalAuthRouter.create());

		let provider = [AuthenticationProvider.LOCAL];

		if (oAuthConfiguration.google) {
			router.use("/google", GoogleOAuth2Router.create(oAuthConfiguration.google));
			provider.push(AuthenticationProvider.GOOGLE);
		}

		router.get("/providers", (request, response) => {
			response.json(provider);
		});

		router.get("/user", checkAuthentication, (request, response) => {
			User.restore(request.user, (error, user) => {
				if (error) {
					Logger.error(`Unable to get user: ${error.message}`);
					Router.sendError(response, error.message);
				}
				else {
					FeatureModel.restoreAll(request.user, (error, featureModels) => {
						if (error) {
							Logger.error(`Unable to get user: ${error.message}`);
							Router.sendError(response, error.message);
						}
						else {
							user.featureModels = featureModels;
							response.json(user);
						}
					});
				}
			});
		});

		router.delete("/user", checkAuthentication, (request, response) => {
			User.delete(request.user, error => {
				if (error) {
					Logger.error(`Unable to delete user: ${error.message}`);
					Router.sendError(response, error.message);
				}
				else {
					Logger.success(`Deleted user: ${request.user}`);
					request.logout();
					Router.sendSuccess(response);
				}
			});
		});

		router.post("/settings", checkAuthentication, (request, response) => {
			User.storeSettings(request.user, request.body, error => {
				if (error) {
					Logger.error(`Unable to post settings: ${error.message}`);
					Router.sendError(response, error.message);
				}
				else {
					Router.sendSuccess(response);
				}
			});
		});

		router.post("/featuremodel", checkAuthentication, (request, response) => {
			FeatureModel.store(new FeatureModel(request.user, request.body), error => {
				if (error) {
					Logger.error(`Unable to post feature model: ${error.message}`);
					Router.sendError(response, error.message);
				}
				else {
					Router.sendSuccess(response);
				}
			});
		});

		router.delete("/featuremodel/:id", checkAuthentication, (request, response) => {
			if (request.params.id) {
				FeatureModel.delete(request.user, request.params.id, error => {
					if (error) {
						Logger.error(`Unable to delete feature model: ${error.message}`);
						Router.sendError(response, error.message);
					}
					else {
						Router.sendSuccess(response);
					}
				});
			}
			else {
				Router.sendError(response, "Unable to delete feature model: Missing parameter 'id'.", 400);
			}
		});

		router.get("/signoff", (request, response) => {
			request.logout();
			request.session.destroy();
			response.redirect(HTTPServer.WEBAPP_ROUTE);
		});

		return router;
	}
}

function checkAuthentication(request, response, next) {
	if (request.isAuthenticated()) {
		next();
	}
	else {
		response.sendStatus(401);
	}
}

module.exports = AccountRouter;
