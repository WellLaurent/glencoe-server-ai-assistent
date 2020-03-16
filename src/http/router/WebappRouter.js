const path = require("path");

const express = require("express");

const I18N = require("../../I18N");
const MarkdownRouter = require("./MarkdownRouter");
const Router = require("./Router");

let router = Router.create();

router.ROUTE = "/webapp";

router.get("/", (request, response) => {
	Router.send(response, I18N.getIndexFile(request));
});

router.use("/", express.static(path.join(path.dirname(require.main.filename), "webapp")));

router.use("/md", MarkdownRouter);

module.exports = router;
