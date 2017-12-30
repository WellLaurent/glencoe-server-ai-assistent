const GoogleOAuth2Router = require("./GoogleOAuth2Router");
const Router = require("../Router");
const HTTPServer = require("../../HTTPServer");
const Logger = require("../../../Logger");
const User = require("../../../db/User");

class AccountRouter extends Router {
	static create(oAuthClientIDFiles) {
		let router = super.create();

		router.use("/google", GoogleOAuth2Router.create(oAuthClientIDFiles.google));

		router.get("/user", checkAuthentication, (request, response) => {
			User.restore(request.user, (error, user) => {
				response.json(error ? null : user);
			});
		});

		router.delete("/user", checkAuthentication, (request, response) => {
			User.delete(request.user, error => {
				if (error) {
					response.sendStatus(500);
				}
				else {
					Logger.log(`DELETED USER: ${request.user}`);
					response.sendStatus(204);
				}
			});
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
