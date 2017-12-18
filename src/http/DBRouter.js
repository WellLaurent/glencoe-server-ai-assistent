const bodyParser = require("body-parser");
const express = require("express");
const nano = require("nano")("bettingc:#21840SNOgardglencoe@http://localhost:5984");	// TODO

const ResponseType = require("glencoe-lib").ResponseType;

const HTTPResponse = require("./HTTPResponse");
const HTTPServer = require("./HTTPServer");
const Logger = require("../Logger");
const SolverFarm = require("../solver/SolverFarm");

let router = express.Router();	// eslint-disable-line new-cap

router.use(bodyParser.json({
	limit: HTTPServer.PAYLOAD_MAX_BYTES
}));

//router.get("/login", login);

module.exports = router;
