const bodyParser = require("body-parser");
const express = require("express");

const HTTPServer = require("../HTTPServer");

let router = express.Router();	// eslint-disable-line new-cap

router.use(bodyParser.json({ limit: HTTPServer.PAYLOAD_MAX_BYTES }));

module.exports = router;
