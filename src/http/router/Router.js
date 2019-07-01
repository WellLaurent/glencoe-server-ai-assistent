const express = require("express");

exports.WEBAPP_ROUTE = "/webapp";
exports.PAYLOAD_MAX_BYTES = 1024 * 1024;

exports.create = function () {
	return express.Router();	// eslint-disable-line new-cap
};

exports.checkAuthentication = function (request, response, next) {
	if (request.isAuthenticated()) {
		next();
	}
	else {
		response.sendStatus(401);
	}
};

exports.sendError = function (response, message, statusCode = 500) {
	response.status(statusCode).json({
		error: true,
		message
	});
};

exports.sendSuccess = function (response) {
	response.status(200).json({ error: false });
};
