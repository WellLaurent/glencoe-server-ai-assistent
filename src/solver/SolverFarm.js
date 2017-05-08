const Clasp = require("./binding/Clasp");
const CryptoMiniSat = require("./binding/CryptoMiniSat");
const Glucose = require("./binding/Glucose");
const MapleCOMSPS = require("./binding/MapleCOMSPS");
const MiniSat = require("./binding/MiniSat");
const PicoSAT = require("./binding/PicoSAT");
const SPASS = require("./binding/SPASS");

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
	return new Promise((resolve, reject) => {
		let data = {
			solverId: solverId,
			checkId: checkId,
			modelId: modelId
		};

		if (!solverExists(solverId)) {
			data.message = `Solver ${solverId} does not exist.`;
			reject(data);
		}

		let solver = getSolver(solverId);

		if (!solverSupportsCheck(solverId, checkId)) {
			solverId = getSolverSupportingCheck(checkId);
			data.solverId = solverId;
		}

		solver.executeCheck(checkId, formulae).then(result => {
			data.result = result;
			resolve(data);
		}).catch(reason => {
			data.message = reason.toString();
			reject(data);
		});
	});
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
	return Promise.race(getPromisesForSupportingSolvers(checkId, modelId, formulae));
};

function getPromisesForSupportingSolvers(checkId, modelId, formulae) {
	let promises = [];
	for (let solverId of SolversSupportingCheck[checkId]) {
		promises.push(exports.executeCheck(solverId, checkId, modelId, formulae));
	}
	return promises;
}
