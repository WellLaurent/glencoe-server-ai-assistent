const express = require("express");

const GoogleRouter = require("./GoogleRouter");
const HTTPServer = require("../HTTPServer");
const Logger = require("../../Logger");

let router = express.Router();	// eslint-disable-line new-cap

router.use("/google", GoogleRouter);

router.get("/user", checkAuthentication, (request, response) => {
	response.json(request.user);
});

router.delete("/user", checkAuthentication, (request, response) => {
	// TODO: delete everything
	Logger.log(`DELETED USER: ${request.user}`);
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
