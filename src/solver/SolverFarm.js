const Clasp = require("./binding/Clasp");
const CryptoMiniSat = require("./binding/CryptoMiniSat");
const Glucose = require("./binding/Glucose");
const MapleCOMSPS = require("./binding/MapleCOMSPS");
const MiniSat = require("./binding/MiniSat");
const PicoSAT = require("./binding/PicoSAT");
const SPASS = require("./binding/SPASS");
const MiniC2D = require("./binding/MiniC2D");

const TIMEOUT = 90000;
const TIMEOUT_MESSAGE = "Timeout exceeded.";

const Solvers = {};
const SolversSupportingCheck = {};

const SolverInfo = {};
const CheckInfo = new Set();

addSolver(new PicoSAT());
addSolver(new MiniSat());
addSolver(new MapleCOMSPS());
addSolver(new CryptoMiniSat());
addSolver(new Glucose());
addSolver(new Clasp());
addSolver(new SPASS());
addSolver(new MiniC2D());

function addSolver(solver) {
	let solverId = solver.getId();

	Solvers[solverId] = solver;

	SolverInfo[solverId] = {
		name: solver.getName(),
		checks: solver.getSupportedChecks()
	};

	for (let checkId of solver.getSupportedChecks()) {
		addCheck(solverId, checkId);
	}
}

function addCheck(solverId, checkId) {
	CheckInfo.add(checkId);

	if (!SolversSupportingCheck[checkId]) {
		SolversSupportingCheck[checkId] = [];
	}
	SolversSupportingCheck[checkId].push(solverId);
}

exports.getList = function () {
	return {
		solvers: SolverInfo,
		checks: Array.from(CheckInfo)
	};
};

exports.executeCheck = function (solverId, checkId, modelId, formulae) {
	let data = {
		solverId: solverId,
		checkId: checkId,
		modelId: modelId
	};

	return Promise.race([new Promise((resolve, reject) => {
		if (!solverExists(solverId)) {
			data.message = `Solver ${solverId} does not exist.`;
			reject(data);
		}

		if (!solverSupportsCheck(solverId, checkId)) {
			solverId = getSolverSupportingCheck(checkId);
			data.solverId = solverId;
		}

		let solver = getSolver(solverId);
		solver.executeCheck(checkId, formulae).then(result => {
			data.result = result;
			resolve(data);
		}).catch(reason => {
			data.message = reason.toString();
			reject(data);
		});
	}), new Promise((resolve, reject) => {
		setTimeout(() => {
			data.message = TIMEOUT_MESSAGE;
			reject(data);
		}, TIMEOUT);
	})]);
};

function solverExists(solverId) {
	return Solvers.hasOwnProperty(solverId);
}

function getSolver(solverId) {
	return solverExists(solverId) ? Solvers[solverId] : null;
}

function solverSupportsCheck(solverId, checkId) {
	return solverExists(solverId) ? getSolver(solverId).supportsCheck(checkId) : false;
}

function getSolverSupportingCheck(checkId) {
	let solversSupportingCheck = SolversSupportingCheck[checkId];

	return solversSupportingCheck ? solversSupportingCheck[0] : null;
}

exports.executeCheckRace = function (checkId, modelId, formulae) {
	return Promise.race(executeCheckForSupportingSolvers(checkId, modelId, formulae));
};

function executeCheckForSupportingSolvers(checkId, modelId, formulae) {
	return SolversSupportingCheck[checkId].map(solverId => {
		return exports.executeCheck(solverId, checkId, modelId, formulae);
	});
}
