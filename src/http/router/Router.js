const express = require("express");

class Router {
	static create() {
		return express.Router();	// eslint-disable-line new-cap
	}

	static sendError(response, message, statusCode = 500) {
		response.status(statusCode).json({
			error: true,
			message
		});
	}

	static sendSuccess(response) {
		response.status(200).json({ error: false });
	}
}

module.exports = Router;
