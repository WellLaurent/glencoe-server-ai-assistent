const bodyParser = require("body-parser");
const express = require("express");

const Logger = require("../../Logger");

exports.WEBAPP_ROUTE = "/webapp";

exports.create = function (useJSONParser = true) {
	let router = express.Router();	// eslint-disable-line new-cap

	if (useJSONParser) {
		/*router.use(bodyParser.json({ limit: 1024 * 1024 }));

		router.use((error, request, response, next) => {
			if (response.headersSent) {
				next(error);
			}
			else {
				let message = `Unable to parse request: ${error.message}`;
				Logger.error(message);
				exports.send(response, new Error(message), 400);
			}
		});*/
	}

	return router;
};

exports.createRedirect = function (location) {
	return (request, response) => {
		exports.redirect(response, location);
	};
};

exports.redirect = function (response, location) {
	response.redirect(301, location);
};

exports.send = function (response, body = undefined, statusCode = 200) {
	if (typeof body === "undefined") {
		response.sendStatus(statusCode);
	}
	else {
		response.status(statusCode).send(body);
	}
};

exports.sendText = function (response, text, statusCode = 200) {
	response.status(statusCode).type("text/plain").send(text);
};

exports.checkAuthentication = function (request, response, next) {
	if (request.isAuthenticated()) {
		next();
	}
	else {
		response.sendStatus(401);
	}
};

exports.signOff = function (request) {
	request.logout();
	request.session.destroy();
};
