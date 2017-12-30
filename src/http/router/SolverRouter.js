const bodyParser = require("body-parser");
const ResponseType = require("glencoe-lib").ResponseType;

const Router = require("./Router");
const HTTPResponse = require("../HTTPResponse");
const HTTPServer = require("../HTTPServer");
const Logger = require("../../Logger");
const SolverFarm = require("../../solver/SolverFarm");

class SolverRouter extends Router {
	static create() {
		let router = super.create();

		router.use(bodyParser.json({ limit: HTTPServer.PAYLOAD_MAX_BYTES }));

		router.get("/list", (request, response) => {
			response.json(new HTTPResponse(ResponseType.LIST, SolverFarm.getList()));
		});

		router.post("/check", (request, response) => {
			let message = request.body;

			if (!message.checkId) {
				response.json(new HTTPResponse(ResponseType.ERROR, "Property 'checkId' not found."));
				return;
			}
			if (!message.modelId) {
				response.json(new HTTPResponse(ResponseType.ERROR, "Property 'modelId' not found."));
				return;
			}
			if (!message.formulae) {
				response.json(new HTTPResponse(ResponseType.ERROR, "Property 'formulae' not found."));
				return;
			}

			Logger.log(`REQUEST\t\t${message.modelId} / ${message.solverId} / ${message.checkId}`);

			if (message.solverId) {
				SolverFarm.executeCheck(message.solverId, message.checkId, message.modelId, message.formulae).then(result => {
					Logger.log(`CHECK: OK\t${result.modelId} / ${result.solverId} / ${result.checkId}: ${result.result}`);
					response.json(new HTTPResponse(ResponseType.RESULT, result));
				}).catch(reason => {
					Logger.error(`CHECK: FAIL\t${reason.modelId} / ${reason.solverId} / ${reason.checkId}: ${reason.message}`);
					response.json(new HTTPResponse(ResponseType.ERROR, reason));
				});
			}
			else {
				SolverFarm.executeCheckRace(message.checkId, message.modelId, message.formulae).then(result => {
					Logger.log(`RACE:  OK\t${result.modelId} / ${result.solverId} / ${result.checkId}: ${result.result}`);
					response.json(new HTTPResponse(ResponseType.RESULT, result));
				}).catch(reason => {
					Logger.error(`RACE:  FAIL\t${reason.modelId} / ${reason.solverId} / ${reason.checkId}: ${reason.message}`);
					response.json(new HTTPResponse(ResponseType.ERROR, reason));
				});
			}
		});

		return router;
	}
}

module.exports = SolverRouter;
