const HTTPResponse = require("./HTTPResponse");
const Logger = require("../Logger");
const Solver = require("../solver/Solver.js");

exports.sendList = function (request, response) {
	response.json(new HTTPResponse(HTTPResponse.LIST, Solver.getInterface()));
};

exports.check = function (request, reponse) {
	let message = request.body;

	if (!message.checkId) {
		reponse.json(new HTTPResponse(HTTPResponse.ERROR, "Property 'checkId' not found."));
		return;
	}
	if (!message.modelId) {
		reponse.json(new HTTPResponse(HTTPResponse.ERROR, "Property 'modelId' not found."));
		return;
	}
	if (!message.formulae) {
		reponse.json(new HTTPResponse(HTTPResponse.ERROR, "Property 'formulae' not found."));
		return;
	}

	if (message.solverId) {
		Solver.check(message.solverId, message.checkId, message.modelId, message.formulae).then(result => {
			Logger.log("CHECK: OK      %s / %s / %s: %s", result.modelId, result.solverId, result.checkId, result.result);
			reponse.json(new HTTPResponse(HTTPResponse.RESULT, result));
		}).catch(reason => {
			Logger.error("CHECK: FAIL    %s / %s / %s: %s", reason.modelId, reason.solverId, reason.checkId, reason.message);
			reponse.json(new HTTPResponse(HTTPResponse.ERROR, reason));
		});
	}
	else {
		Solver.race(message.checkId, message.modelId, message.formulae).then(result => {
			Logger.log("RACE:  OK      %s / %s / %s: %s", result.modelId, result.solverId, result.checkId, result.result);
			reponse.json(new HTTPResponse(HTTPResponse.RESULT, result));
		}).catch(reason => {
			Logger.error("RACE:  FAIL    %s / %s / %s: %s", reason.modelId, reason.solverId, reason.checkId, reason.message);
			reponse.json(new HTTPResponse(HTTPResponse.ERROR, reason));
		});
	}
};
