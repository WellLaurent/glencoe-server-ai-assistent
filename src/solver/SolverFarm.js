const Check = require("glencoe-lib").Check;

const PicoSAT = require("./binding/PicoSAT");
const MiniSat = require("./binding/MiniSat");
const MapleCOMSPS = require("./binding/MapleCOMSPS");
const CryptoMiniSat = require("./binding/CryptoMiniSat");
const Glucose = require("./binding/Glucose");
const Clasp = require("./binding/Clasp");
const SPASS = require("./binding/SPASS");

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
