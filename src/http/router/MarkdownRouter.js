const fs = require("fs");
const md2html = require("glencoe-md").md2html;
const path = require("path");

const I18N = require("../../I18N");
const Router = require("./Router");

const MARKDOWN_EXTENSION = ".md";

let mdDirectory = path.join(path.dirname(require.main.filename), "md");
let mdFilenames = fs.readdirSync(mdDirectory).filter(fileName => path.extname(fileName) === MARKDOWN_EXTENSION);

let mdFiles = new Map();
for (let mdFilename of mdFilenames) {
	mdFiles.set(path.basename(mdFilename, MARKDOWN_EXTENSION), fs.readFileSync(path.join(mdDirectory, mdFilename), "utf8"));
}

let router = Router.create(false);

router.get("/", (request, response) => {
	Router.sendText(response, I18N.t(request, "MissingParameter"), 400);
});

router.get("/:id", (request, response) => {
	let id = request.params.id;

	if (!mdFiles.has(id)) {
		Router.sendText(response, I18N.t(request, "InvalidParameter_id", { id }), 404);
	}
	else {
		Router.send(response, md2html(mdFiles.get(id), { title: id }));
	}
});

module.exports = router;
