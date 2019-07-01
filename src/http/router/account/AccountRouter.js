const bodyParser = require("body-parser");

const AuthenticationProvider = require("glencoe-lib").AuthenticationProvider;

const FeatureModel = require("../../../db/dao/FeatureModel");
const GoogleOAuth2Router = require("./GoogleOAuth2Router");
const LocalAuthRouter = require("./LocalAuthRouter");
const Logger = require("../../../Logger");
const Router = require("../Router");
const User = require("../../../db/dao/User");

let router = Router.create();

router.use(bodyParser.json({ limit: Router.PAYLOAD_MAX_BYTES }));

let providers = [AuthenticationProvider.LOCAL];

router.get("/providers", (request, response) => {
	response.json(providers);
});

router.use("/local", LocalAuthRouter);

router.get("/user", Router.checkAuthentication, (request, response) => {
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

router.delete("/user", Router.checkAuthentication, (request, response) => {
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

router.post("/settings", Router.checkAuthentication, (request, response) => {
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

router.post("/featuremodel", Router.checkAuthentication, (request, response) => {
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

router.delete("/featuremodel/:id", Router.checkAuthentication, (request, response) => {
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
	response.redirect(Router.WEBAPP_ROUTE);
});

exports.setup = function (oAuthConfiguration) {
	if (oAuthConfiguration.google) {
		providers.push(AuthenticationProvider.GOOGLE);
		router.use("/google", GoogleOAuth2Router.setup(oAuthConfiguration.google));
	}

	return router;
};
