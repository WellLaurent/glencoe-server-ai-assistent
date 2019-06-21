const bodyParser = require("body-parser");

const HTTPResponseType = require("glencoe-lib").HTTPResponseType;

const HTTPResponse = require("../HTTPResponse");
const HTTPServer = require("../HTTPServer");
const Logger = require("../../Logger");
const Router = require("./Router");
const SolverFarm = require("../../solver/SolverFarm");

class SolverRouter extends Router {
	static create() {
		let router = super.create();

		router.use(bodyParser.json({ limit: HTTPServer.PAYLOAD_MAX_BYTES }));

		router.get("/list", (request, response) => {
			response.json(new HTTPResponse(HTTPResponseType.LIST, SolverFarm.getList()));
		});

		router.post("/check", (request, response) => {
			let body = request.body;

			if (!body.solverId) {
				body.message = "Property 'solverId' not found.";
				response.json(new HTTPResponse(HTTPResponseType.ERROR, body));
				return;
			}
			if (!body.checkId) {
				body.message = "Property 'checkId' not found.";
				response.json(new HTTPResponse(HTTPResponseType.ERROR, body));
				return;
			}
			if (!body.modelId) {
				body.message = "Property 'modelId' not found.";
				response.json(new HTTPResponse(HTTPResponseType.ERROR, body));
				return;
			}
			if (!body.formulae) {
				body.message = "Property 'formulae' not found.";
				response.json(new HTTPResponse(HTTPResponseType.ERROR, body));
				return;
			}

			Logger.log(`Check request:\t${body.modelId} / ${body.solverId} / ${body.checkId}`);

			SolverFarm.executeCheck(body.solverId, body.checkId, body.modelId, body.formulae).then(data => {
				Logger.success(`Check success:\t${data.modelId} / ${data.solverId} / ${data.checkId}: ${data.result}`);
				response.json(new HTTPResponse(HTTPResponseType.RESULT, data));
			}).catch(data => {
				Logger.error(`Check fail:   \t${data.modelId} / ${data.solverId} / ${data.checkId}: ${data.message}`);
				response.json(new HTTPResponse(HTTPResponseType.ERROR, data));
			});
		});

		router.post("/dimacs", (request, response) => {
			let body = request.body;

			if (!body.modelId) {
				body.message = "Property 'modelId' not found.";
				response.json(new HTTPResponse(HTTPResponseType.ERROR, body));
				return;
			}
			if (!body.formulae) {
				body.message = "Property 'formulae' not found.";
				response.json(new HTTPResponse(HTTPResponseType.ERROR, body));
				return;
			}

			Logger.log(`DIMACS request:\t${body.modelId}`);

			SolverFarm.convertToDIMACS(body.modelId, body.formulae).then(data => {
				Logger.success(`DIMACS success:\t${data.modelId}: ${data.result.substring(0, data.result.indexOf("\n"))}…`);
				response.json(new HTTPResponse(HTTPResponseType.RESULT, data));
			}).catch(data => {
				Logger.error(`DIMACS fail:   \t${data.modelId}: ${data.message}`);
				response.json(new HTTPResponse(HTTPResponseType.ERROR, data));
			});
		});

		return router;
	}
}

module.exports = SolverRouter;
