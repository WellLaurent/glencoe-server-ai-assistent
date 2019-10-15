const WebSocketServer = require("websocket").server;

const License = require("../License");
const Logger = require("../Logger");

let webSocketServer = null;

exports.start = function (server) {
	webSocketServer = new WebSocketServer({
		httpServer: server,
		autoAcceptConnections: false
	});

	webSocketServer.on("request", request => {
		if (exports.getConcurrentUsers() < License.getMaximalConcurentUsers()) {
			request.accept();
		}
		else {
			request.reject();
			Logger.error(`Maximal number of concurrent users (${exports.getConcurrentUsers()}) reached`);
		}
	});
};

exports.getConcurrentUsers = function () {
	return webSocketServer ? webSocketServer.connections.length : 0;
};
