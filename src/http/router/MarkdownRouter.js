const express = require("express");
const fs = require("fs");
const markdown = require("markdown").markdown;
const path = require("path");

const MARKDOWN_EXTENSION = ".md";

let mdDirectory = path.join(path.dirname(require.main.filename), "md");
let mdFileNames = fs.readdirSync(mdDirectory).filter(fileName => path.extname(fileName) === MARKDOWN_EXTENSION);

let mdFiles = {};
for (let mdFileName of mdFileNames) {
	mdFiles[path.basename(mdFileName, MARKDOWN_EXTENSION)] = fs.readFileSync(path.join(mdDirectory, mdFileName), "utf8");
}

let router = express.Router();	// eslint-disable-line new-cap

router.get("/:filename", (request, response) => {
	let fileName = request.params.filename;
	if (mdFiles.hasOwnProperty(fileName)) {
		response.send(markdown.toHTML(mdFiles[fileName]));
	}
	else {
		response.sendStatus(404);
	}
});

module.exports = router;
