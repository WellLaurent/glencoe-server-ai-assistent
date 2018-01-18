const express = require("express");
const fs = require("fs");
const markdown = require("markdown").markdown;
const path = require("path");

const MARKDOWN_EXTENSION = ".md";

let mdDirectory = path.join(path.dirname(require.main.filename), "md");
let mdFilenames = fs.readdirSync(mdDirectory).filter(fileName => path.extname(fileName) === MARKDOWN_EXTENSION);

let mdFiles = {};
for (let mdFilename of mdFilenames) {
	mdFiles[path.basename(mdFilename, MARKDOWN_EXTENSION)] = fs.readFileSync(path.join(mdDirectory, mdFilename), "utf8");
}

let router = express.Router();	// eslint-disable-line new-cap

router.get("/:id", (request, response) => {
	let id = request.params.id;
	if (mdFiles.hasOwnProperty(id)) {
		response.send(render(mdFiles[id]));
	}
	else {
		response.sendStatus(404);
	}
});

function render(markdownText) {
	let body = markdown.toHTML(markdownText);

	return `<html>
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Glencoe</title>
<link rel="icon" type="image/vnd.microsoft.icon" href="../glencoe.ico" />
<link href="https://fonts.googleapis.com/css?family=Roboto:300" rel="stylesheet">
<style>
html {
font-family: 'Roboto', 'Helvetica', 'Arial', sans-serif;
font-weight: 300;
font-size: 70%
-webkit-font-smoothing: antialiased;
-moz-osx-font-smoothing: grayscale;
text-rendering: optimizeLegibility;
}
body { padding: 1.618em; }
</style>
</head>
<body>
${body}
</body>
</html>`;
}

module.exports = router;
