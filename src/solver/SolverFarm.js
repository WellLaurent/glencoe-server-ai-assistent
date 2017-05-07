const Check = require("glencoe-lib").Check;

const PicoSAT = require("./bindings/PicoSAT");
const MiniSat = require("./bindings/MiniSat");
const MapleCOMSPS = require("./bindings/MapleCOMSPS");
const CryptoMiniSat = require("./bindings/CryptoMiniSat");
const Glucose = require("./bindings/Glucose");
const Clasp = require("./bindings/Clasp");
const SPASS = require("./bindings/SPASS");

const CheckInfo = {};

function addCheck(checkId, name) {
	CheckInfo[checkId] = { name: name };
}

addCheck(Check.CONSISTENCY, "Consistency");
addCheck(Check.DEADFEATURES, "Dead Features");
addCheck(Check.POSSIBLECONFIGURATIONS, "Possible Configurations");

const Solvers = {};
const SolversSupportingCheck = {};
const SolverInfo = {};

function addSolver(solver) {
	let solverId = solver.getId();

	Solvers[solverId] = solver;

	for (let checkId of solver.getSupportedChecks()) {
		if (!SolversSupportingCheck[checkId]) {
			SolversSupportingCheck[checkId] = [];
		}
		SolversSupportingCheck[checkId].push(solverId);
	}

	SolverInfo[solverId] = {
		name: solver.getName(),
		checks: solver.getSupportedChecks()
	};
}

addSolver(new PicoSAT());
addSolver(new MiniSat());
addSolver(new MapleCOMSPS());
addSolver(new CryptoMiniSat());
addSolver(new Glucose());
addSolver(new Clasp());
addSolver(new SPASS());

exports.getList = function () {
	return {
		checks: CheckInfo,
		solvers: SolverInfo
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

		let solver = Solvers[solverId];

		if (!solverSupportsCheck(solverId, checkId)) {
			solverId = getSolverSupportingCheck(checkId);
			data.solverId = solverId;
		}

		let checkPromise = solver.checks[checkId](formulae);
		checkPromise.then(result => {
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

function solverSupportsCheck(solverId, checkId) {
	if (!solverExists(solverId)) {
		return false;
	}
	return Solvers[solverId].supportsCheck(checkId);
}

function getSolverSupportingCheck(checkId) {
	return SolversSupportingCheck[checkId][0];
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
