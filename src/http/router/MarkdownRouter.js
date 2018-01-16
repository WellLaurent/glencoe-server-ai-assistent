const express = require("express");
const fs = require("fs");
const markdown = require("markdown").markdown;
const path = require("path");

const licenseFileContent = fs.readFileSync(path.join(path.dirname(require.main.filename), "LICENSE.md"), "utf8");

let router = express.Router();	// eslint-disable-line new-cap

router.get("/LICENSE.md", (request, response) => {
	response.send(markdown.toHTML(licenseFileContent));
});

module.exports = router;
