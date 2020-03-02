const AuthenticationProvider = require("glencoe-lib").AuthenticationProvider;

const FeatureModel = require("../../../db/dao/FeatureModel");
const GoogleOAuth2Router = require("./GoogleOAuth2Router");
const LocalAuthRouter = require("./LocalAuthRouter");
const Logger = require("../../../Logger");
const Router = require("../Router");
const User = require("../../../db/dao/User");

let router = Router.create();

let providers = [AuthenticationProvider.LOCAL];

router.get("/providers", (request, response) => {
	Router.send(response, providers);
});

router.use("/local", LocalAuthRouter);

router.get("/user", Router.checkAuthentication, (request, response) => {
	User.restore(request.user, (error, user) => {
		if (error) {
			onError(response, error);
		}
		else {
			FeatureModel.restoreAll(request.user, (error, featureModels) => {
				if (error) {
					onError(response, error);
				}
				else {
					user.featureModels = featureModels;
					Router.send(response, user);
				}
			});
		}
	});
});

router.delete("/user", Router.checkAuthentication, (request, response) => {
	User.delete(request.user, error => {
		if (error) {
			onError(response, error);
		}
		else {
			Logger.success(`Deleted account: ${request.user}`);
			Router.signOff(request);
			onSuccess(response);
		}
	});
});

router.post("/settings", Router.checkAuthentication, (request, response) => {
	User.storeSettings(request.user, request.body, error => {
		onResult(response, error);
	});
});

router.post("/featuremodel", Router.checkAuthentication, (request, response) => {
	FeatureModel.store(new FeatureModel(request.user, request.body), error => {
		onResult(response, error);
	});
});

router.delete("/featuremodel/:id", Router.checkAuthentication, (request, response) => {
	FeatureModel.delete(request.user, request.params.id, error => {
		onResult(response, error);
	});
});

router.get("/signoff", (request, response) => {
	Router.signOff(request);
	response.redirect(Router.WEBAPP_ROUTE);
});

function onResult(response, error) {
	if (error) {
		onError(response, error);
	}
	else {
		onSuccess(response);
	}
}

function onError(response, error) {
	Logger.error(error.message);
	Router.sendError(response, error.message);
}

function onSuccess(response) {
	Router.sendSuccess(response);
}

exports.setup = function (oAuthConfiguration) {
	if (oAuthConfiguration.google) {
		providers.push(AuthenticationProvider.GOOGLE);
		router.use("/google", GoogleOAuth2Router.setup(oAuthConfiguration.google));
	}

	return router;
};
