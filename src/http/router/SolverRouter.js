const glencoe = require("glencoe-lib");
const HTTPResponse = glencoe.HTTPResponse;
const HTTPResponseType = glencoe.HTTPResponseType;

const Logger = require("../../Logger");
const Router = require("./Router");
const SolverFarm = require("../../solver/SolverFarm");

let router = Router.create();

router.get("/", (request, response) => {
	Router.send(response, new HTTPResponse(HTTPResponseType.OK, SolverFarm.getList()));
});

router.post("/analysis", async (request, response) => {
	let body = request.body;

	if (!body.solverId) {
		body.message = "Property 'solverId' not found";
		Router.send(response, new HTTPResponse(HTTPResponseType.ERROR, body));
		return;
	}
	if (!body.analysisId) {
		body.message = "Property 'analysisId' not found";
		Router.send(response, new HTTPResponse(HTTPResponseType.ERROR, body));
		return;
	}
	if (!body.modelId) {
		body.message = "Property 'modelId' not found";
		Router.send(response, new HTTPResponse(HTTPResponseType.ERROR, body));
		return;
	}
	if (!body.formulae) {
		body.message = "Property 'formulae' not found";
		Router.send(response, new HTTPResponse(HTTPResponseType.ERROR, body));
		return;
	}

	Logger.log(`Analysis request:\t${body.modelId} / ${body.solverId} / ${body.analysisId}`);

	try {
		let data = await SolverFarm.executeAnalysis(body.solverId, body.analysisId, body.modelId, body.formulae);
		Logger.success(`Analysis success:\t${data.modelId} / ${data.solverId} / ${data.analysisId}: ${data.result}`);
		Router.send(response, new HTTPResponse(HTTPResponseType.OK, data));
	}
	catch (data) {
		Logger.error(`Analysis fail:   \t${data.modelId} / ${data.solverId} / ${data.analysisId}: ${data.message}`);
		Router.send(response, new HTTPResponse(HTTPResponseType.ERROR, data));
	}
});

router.post("/config", async (request, response) => {
	let body = request.body;

	if (!body.mode) {
		body.message = "Property 'mode' not found";
		Router.send(response, new HTTPResponse(HTTPResponseType.ERROR, body));
		return;
	}
	if (!body.modelId) {
		body.message = "Property 'modelId' not found";
		Router.send(response, new HTTPResponse(HTTPResponseType.ERROR, body));
		return;
	}
	if (!body.configurationId) {
		body.message = "Property 'configurationId' not found";
		Router.send(response, new HTTPResponse(HTTPResponseType.ERROR, body));
		return;
	}
	if (!body.formulae) {
		body.message = "Property 'formulae' not found";
		Router.send(response, new HTTPResponse(HTTPResponseType.ERROR, body));
		return;
	}

	Logger.log(`Config request:\t${body.modelId} / ${body.configurationId} / ${body.mode}`);

	try {
		let data = await SolverFarm.executeConfiguration(body.mode, body.modelId, body.configurationId, body.formulae);
		Logger.success(`Config success:\t${data.modelId} / ${body.configurationId} / ${data.mode}: ${data.result.status}`);
		Router.send(response, new HTTPResponse(HTTPResponseType.OK, data));
	}
	catch (data) {
		Logger.error(`Config fail:   \t${data.modelId} / ${body.configurationId} / ${data.mode}: ${data.message}`);
		Router.send(response, new HTTPResponse(HTTPResponseType.ERROR, data));
	}
});

router.post("/dimacs", async (request, response) => {
	let body = request.body;

	if (!body.modelId) {
		body.message = "Property 'modelId' not found";
		Router.send(response, new HTTPResponse(HTTPResponseType.ERROR, body));
		return;
	}
	if (!body.formulae) {
		body.message = "Property 'formulae' not found";
		Router.send(response, new HTTPResponse(HTTPResponseType.ERROR, body));
		return;
	}

	Logger.log(`DIMACS request:\t${body.modelId}`);

	try {
		let data = await SolverFarm.convertToDIMACS(body.modelId, body.formulae);
		Logger.success(`DIMACS success:\t${data.modelId}: ${data.result.substring(0, data.result.indexOf("\n"))}…`);
		Router.send(response, new HTTPResponse(HTTPResponseType.OK, data));
	}
	catch (data) {
		Logger.error(`DIMACS fail:   \t${data.modelId}: ${data.message}`);
		Router.send(response, new HTTPResponse(HTTPResponseType.ERROR, data));
	}
});

module.exports = router;
