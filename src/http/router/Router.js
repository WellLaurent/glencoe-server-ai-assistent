const bodyParser = require("body-parser");
const express = require("express");

const Logger = require("../../Logger");

exports.WEBAPP_ROUTE = "/webapp";

exports.create = function (useJSONParser = true) {
	let router = express.Router();	// eslint-disable-line new-cap

	if (useJSONParser) {
		router.use(bodyParser.json({ limit: 1024 * 1024 }));

		router.use((error, request, response, next) => {
			if (response.headersSent) {
				next(error);
			}
			else {
				let message = `Unable to parse request: ${error.message}`;
				Logger.error(message);
				exports.sendError(response, message, 400);
			}
		});
	}

	return router;
};

exports.send = function (response, json) {
	response.send(json);
};

exports.sendError = function (response, message, statusCode = 500) {
	response.status(statusCode).json({
		error: true,
		message
	});
};

exports.sendSuccess = function (response, statusCode = 200) {
	response.status(statusCode).json({ error: false });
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
