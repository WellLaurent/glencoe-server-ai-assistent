const express = require("express");

const GoogleRouter = require("./GoogleRouter");
const HTTPServer = require("../HTTPServer");
const Logger = require("../../Logger");
const User = require("../../db/User");

let router = express.Router();	// eslint-disable-line new-cap

router.use("/google", GoogleRouter);

router.get("/user", checkAuthentication, (request, response) => {
	User.restore(request.user, (error, user) => {
		if (error) {
			response.sendStatus(500);
		}
		else {
			response.json(user);
		}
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

function checkAuthentication(request, response, next) {
	if (request.isAuthenticated()) {
		next();
	}
	else {
		response.sendStatus(401);
	}
}

router.get("/signoff", (request, response) => {
	request.logout();
	response.redirect(HTTPServer.WEBAPP_ROUTE);
});

module.exports = router;
