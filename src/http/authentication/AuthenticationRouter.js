const express = require("express");

const GoogleRouter = require("./GoogleRouter");
const HTTPServer = require("../HTTPServer");

let router = express.Router();	// eslint-disable-line new-cap

router.use("/google", GoogleRouter);

router.get("/profile", checkAuthentication, (request, response) => {
	response.json(request.user);
});

router.delete("/profile", checkAuthentication, (request, response) => {
	// TODO: delete everything
});

function checkAuthentication(request, response, next) {
	if (request.isAuthenticated()) {
		next();
	}
	else {
		response.sendStatus(401);
	}
}

router.get("/signoff", request => {
	request.logout();
	request.redirect(HTTPServer.WEBAPP_ROUTE);
});

module.exports = router;
