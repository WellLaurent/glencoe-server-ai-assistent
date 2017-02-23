const Solver = require("../solver/Solver.js");
const HTTPResponse = require("./HTTPResponse");

exports.sendList = function (req, res) {
	res.json(new HTTPResponse(HTTPResponse.LIST, Solver.getInterface()));
};

exports.check = function (req, res) {
	let message = req.body;

	if (!message.checkId) {
		res.json(new HTTPResponse(HTTPResponse.ERROR, "Property 'checkId' not found."));
		return;
	}
	if (!message.modelId) {
		res.json(new HTTPResponse(HTTPResponse.ERROR, "Property 'modelId' not found."));
		return;
	}
	if (!message.formulae) {
		res.json(new HTTPResponse(HTTPResponse.ERROR, "Property 'formulae' not found."));
		return;
	}

	if (message.solverId) {
		Solver.check(message.solverId, message.checkId, message.modelId, message.formulae).then(result => {
			console.log("%s   CHECK: OK     %s / %s / %s: %s", new Date().toUTCString(), result.modelId, result.solverId, result.checkId, result.result);
			res.json(new HTTPResponse(HTTPResponse.RESULT, result));
		}).catch(reason => {
			console.error("%s   CHECK: FAIL   %s / %s / %s: %s", new Date().toUTCString(), reason.modelId, reason.solverId, reason.checkId, reason.message);
			res.json(new HTTPResponse(HTTPResponse.ERROR, reason));
		});
	}
	else {
		Solver.race(message.checkId, message.modelId, message.formulae).then(result => {
			console.log("%s   RACE:  OK     %s / %s / %s: %s", new Date().toUTCString(), result.modelId, result.solverId, result.checkId, result.result);
			res.json(new HTTPResponse(HTTPResponse.RESULT, result));
		}).catch(reason => {
			console.error("%s   RACE:  FAIL   %s / %s / %s: %s", new Date().toUTCString(), reason.modelId, reason.solverId, reason.checkId, reason.message);
			res.json(new HTTPResponse(HTTPResponse.ERROR, reason));
		});
	}
};
