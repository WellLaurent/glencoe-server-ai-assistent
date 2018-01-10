const bodyParser = require("body-parser");

const GoogleOAuth2Router = require("./GoogleOAuth2Router");
const Router = require("../Router");
const HTTPServer = require("../../HTTPServer");
const Logger = require("../../../Logger");
const FeatureModel = require("../../../db/dao/FeatureModel");
const User = require("../../../db/dao/User");

class AccountRouter extends Router {
	static create(oAuthConfiguration) {
		let router = super.create();

		router.use(bodyParser.json({ limit: HTTPServer.PAYLOAD_MAX_BYTES }));

		router.use("/google", GoogleOAuth2Router.create(oAuthConfiguration.google));

		router.get("/user", checkAuthentication, (request, response) => {
			User.restore(request.user, (error, user) => {
				if (error) {
					Logger.error(`Unable to get user: ${error.message}`);
					response.status(500).json(error.message);
				}
				else {
					FeatureModel.restoreAll(request.user, (error, featureModels) => {
						if (error) {
							Logger.error(`Unable to get user: ${error.message}`);
							response.status(500).json(error.message);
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
					response.status(500).json(error.message);
				}
				else {
					Logger.log(`Deleted user: ${request.user}`);
					request.logout();
					response.status(204).json(null);
				}
			});
		});

		router.post("/settings", checkAuthentication, (request, response) => {
			User.storeSettings(request.user, request.body, error => {
				if (error) {
					Logger.error(`Unable to store settings: ${error.message}`);
					response.status(500).json(error.message);
				}
				else {
					response.status(204).json(null);
				}
			});
		});

		router.post("/featuremodel", checkAuthentication, (request, response) => {	// TODO: Testen: Mehrfaches Hochladen nach löschen???
			FeatureModel.store(new FeatureModel(request.user, request.body), error => {
				if (error) {
					Logger.error(`Unable to post feature model: ${error.message}`);
					response.status(500).json(error.message);
				}
				else {
					response.status(204).json(null);
				}
			});
		});

		router.delete("/featuremodel/:id", checkAuthentication, (request, response) => {
			if (request.params.id) {
				FeatureModel.delete(request.user, request.params.id, error => {
					if (error) {
						Logger.error(`Unable to delete feature model: ${error.message}`);
						response.status(500).json(error.message);
					}
					else {
						response.status(204).json(null);
					}
				});
			}
			else {
				response.status(400).json("Unable to delete feature model: Missing parameter 'id'.");
			}
		});

		router.get("/signoff", (request, response) => {
			request.logout();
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
