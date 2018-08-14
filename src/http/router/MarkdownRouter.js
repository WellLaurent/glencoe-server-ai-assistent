const fs = require("fs");
const markdown = require("markdown").markdown;
const path = require("path");

const Router = require("./Router");

const MARKDOWN_EXTENSION = ".md";

let mdDirectory = path.join(path.dirname(require.main.filename), "md");
let mdFilenames = fs.readdirSync(mdDirectory).filter(fileName => path.extname(fileName) === MARKDOWN_EXTENSION);

let mdFiles = new Map();
for (let mdFilename of mdFilenames) {
	mdFiles.set(path.basename(mdFilename, MARKDOWN_EXTENSION), fs.readFileSync(path.join(mdDirectory, mdFilename), "utf8"));
}

class MarkdownRouter extends Router {
	static create() {
		let router = super.create();

		router.get("/:id", (request, response) => {
			let id = request.params.id;
			if (mdFiles.has(id)) {
				response.send(MarkdownRouter.render(mdFiles.get(id)));
			}
			else {
				response.sendStatus(404);
			}
		});

		return router;
	}

	static render(markdownText) {
		let body = markdown.toHTML(markdownText);
		return `<html><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" /><title>Glencoe</title><link rel="icon" type="image/vnd.microsoft.icon" href="../glencoe.ico" /><link href="https://fonts.googleapis.com/css?family=Roboto:300,500|Inconsolata:400" rel="stylesheet"><style>html{font-family:'Roboto','Helvetica Neue Light','Helvetica Neue LT Std Light','Helvetica Neue','Helvetica Neue LT Std','Helvetica','Arial',sans-serif;font-weight:300;font-size:70%;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;}body{padding:1.618em;}h1,h2,h3,h4,h5,h6{font-weight:500;text-transform:uppercase;}h1,h2{color:#FF2262;}pre,code{font-family:'Inconsolata','Consolas',monospace;font-weight:400;}pre{border-left:1px solid black;margin-left:0.5em;padding-left:0.5em;}</style></head><body>${body}</body></html>`;
	}
}

module.exports = MarkdownRouter;
