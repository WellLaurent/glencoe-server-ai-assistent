const ConcurrencyManager = require("./ConcurrencyManager");
const WebSocketServer = require("websocket").server;
const Logger = require("../../Logger");

let clientSocketConnected = true;
let connectedSockets = new Map();

exports.start = function (server) {
	new WebSocketServer({
		httpServer: server,
		autoAcceptConnections: false
	}).on("request", request => {
		if (!originIsAllowed(request.origin)) {
			// Make sure we only accept requests from an allowed origin
			request.reject();
			console.log((new Date()) + ' Connection from origin ' + request.origin + ' rejected.');
			return;
		}

		let socketState = request._socketIsClosing;

		let connection = request.accept();

		connectedSockets.set(request.key, ConcurrencyManager.isConnectionAllowed());

		if (!ConcurrencyManager.isConnectionAllowed()) {
			Logger.log(ConcurrencyManager.REJECTED_CONNECTION);
			tryConnecting(connection);
		}

		if (ConcurrencyManager.isConnectionAllowed()) {
			ConcurrencyManager.manageConnections(!socketState);
			clientSocketConnected = true;
		}

		connection.on("close", function () {
			if (connectedSockets.get(request.key)) {
				ConcurrencyManager.manageConnections(socketState);
				clientSocketConnected = false;
			}
			else {
				clientSocketConnected = true;
			}
			connectedSockets.delete(request.key);
		});
	});
};

function originIsAllowed(origin) {
	// put logic here to detect whether the specified origin is allowed.
	return true;
  }

function tryConnecting(connection) {
	connection.sendUTF(!ConcurrencyManager.isConnectionAllowed());
	if (clientSocketConnected) {
		setTimeout(function () { tryConnecting(connection); }, 2000);
	}
}
