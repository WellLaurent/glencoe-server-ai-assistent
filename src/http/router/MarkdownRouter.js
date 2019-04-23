const fs = require("fs");
const md2html = require("glencoe-md").md2html;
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
				response.send(md2html(mdFiles.get(id), { title: id }));
			}
			else {
				response.sendStatus(404);
			}
		});

		return router;
	}
}

module.exports = MarkdownRouter;
