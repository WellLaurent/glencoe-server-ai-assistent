const express = require("express");

class Router {
	static create() {
		return express.Router();	// eslint-disable-line new-cap
	}
}

module.exports = Router;
