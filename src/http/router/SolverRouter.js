const bodyParser = require("body-parser");

const ResponseType = require("glencoe-lib").ResponseType;

const Router = require("./Router");
const HTTPResponse = require("../HTTPResponse");
const HTTPServer = require("../HTTPServer");
const Logger = require("../../Logger");
const SolverFarm = require("../../solver/SolverFarm");

const MESSAGE_MODELID_NOT_FOUND = "Property 'modelId' not found.";
const MESSAGE_FORMULAE_NOT_FOUND = "Property 'formulae' not found.";

class SolverRouter extends Router {
	static create() {
		let router = super.create();

		router.use(bodyParser.json({ limit: HTTPServer.PAYLOAD_MAX_BYTES }));

		router.get("/list", (request, response) => {
			response.json(new HTTPResponse(ResponseType.LIST, SolverFarm.getList()));
		});

		router.post("/check", (request, response) => {
			let body = request.body;

			if (!body.modelId) {
				body.message = MESSAGE_MODELID_NOT_FOUND;
				response.json(new HTTPResponse(ResponseType.ERROR, body));
				return;
			}
			if (!body.formulae) {
				body.message = MESSAGE_FORMULAE_NOT_FOUND;
				response.json(new HTTPResponse(ResponseType.ERROR, body));
				return;
			}
			if (!body.solverId) {
				body.message = "Property 'solverId' not found.";
				response.json(new HTTPResponse(ResponseType.ERROR, body));
				return;
			}
			if (!body.checkId) {
				body.message = "Property 'checkId' not found.";
				response.json(new HTTPResponse(ResponseType.ERROR, body));
				return;
			}

			Logger.log(`Check request: \t${body.modelId} / ${body.solverId} / ${body.checkId}`);

			SolverFarm.executeCheck(body.modelId, body.formulae, body.solverId, body.checkId).then(data => {
				Logger.success(`Check success:\t${data.modelId} / ${data.solverId} / ${data.checkId}: ${data.result}`);
				response.json(new HTTPResponse(ResponseType.RESULT, data));
			}).catch(data => {
				Logger.error(`Check fail:    \t${data.modelId} / ${data.solverId} / ${data.checkId}: ${data.message}`);
				response.json(new HTTPResponse(ResponseType.ERROR, data));
			});
		});

		router.post("/config", (request, response) => {
			let body = request.body;

			if (!body.modelId) {
				body.message = MESSAGE_MODELID_NOT_FOUND;
				response.json(new HTTPResponse(ResponseType.ERROR, body));
				return;
			}
			if (!body.configurationId) {
				body.message = "Property 'configurationId' not found.";
				response.json(new HTTPResponse(ResponseType.ERROR, body));
				return;
			}
			if (!body.formulae) {
				body.message = MESSAGE_FORMULAE_NOT_FOUND;
				response.json(new HTTPResponse(ResponseType.ERROR, body));
				return;
			}
			if (!body.modeId) {
				body.message = "Property 'modeId' not found.";
				response.json(new HTTPResponse(ResponseType.ERROR, body));
				return;
			}

			Logger.log(`Config request:\t${body.modelId} / ${body.configurationId} / ${body.modeId}`);

			SolverFarm.executeConfiguration(body.modelId, body.configurationId, body.formulae, body.modeId).then(data => {
				Logger.log(`Config success:\t${data.modelId} / ${body.configurationId} / ${data.modeId}: ${data.result.status}`);
				response.json(new HTTPResponse(ResponseType.RESULT, data));
			}).catch(data => {
				Logger.error(`Config fail:   \t${data.modelId} / ${body.configurationId} / ${data.modeId}: ${data.message}`);
				response.json(new HTTPResponse(ResponseType.ERROR, data));
			});
		});

		router.post("/dimacs", (request, response) => {
			let body = request.body;

			if (!body.modelId) {
				body.message = MESSAGE_MODELID_NOT_FOUND;
				response.json(new HTTPResponse(ResponseType.ERROR, body));
				return;
			}
			if (!body.formulae) {
				body.message = MESSAGE_FORMULAE_NOT_FOUND;
				response.json(new HTTPResponse(ResponseType.ERROR, body));
				return;
			}

			Logger.log(`DIMACS request:\t${body.modelId}`);

			SolverFarm.convertToDIMACS(body.modelId, body.formulae).then(data => {
				Logger.success(`DIMACS success:\t${data.modelId}: ${data.result.substring(0, data.result.indexOf("\n"))}…`);
				response.json(new HTTPResponse(ResponseType.RESULT, data));
			}).catch(data => {
				Logger.error(`DIMACS fail:   \t${data.modelId}: ${data.message}`);
				response.json(new HTTPResponse(ResponseType.ERROR, data));
			});
		});

		return router;
	}
}

module.exports = SolverRouter;
