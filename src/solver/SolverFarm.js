const Check = require("glencoe-lib").Check;

const CheckInfo = {};
CheckInfo[Check.CONSISTENCY] = { name: "Consistency" };
CheckInfo[Check.DEADFEATURES] = { name: "Dead Features" };
CheckInfo[Check.POSSIBLECONFIGURATIONS] = { name: "Possible Configurations" };

const SolverInfo = {};
const Solvers = {};
const SolversSupportingCheck = {};

function addSolver(name) {
	let solver = require(`./${name}`);
	if (!solver) {
		throw new Error(`Solver ${name} not found.`);
	}

	let solverId = name.toUpperCase();
	let supportedChecks = Object.keys(solver.checks);

	SolverInfo[solverId] = {
		name: solver.name,
		checks: supportedChecks
	};

	Solvers[solverId] = solver;

	for (let checkId of supportedChecks) {
		if (!SolversSupportingCheck[checkId]) {
			SolversSupportingCheck[checkId] = [];
		}
		SolversSupportingCheck[checkId].push(solverId);
	}
}

addSolver("PicoSAT");
addSolver("MiniSat");
addSolver("MapleCOMSPS");
addSolver("CryptoMiniSat");
addSolver("Glucose");
addSolver("Clasp");
addSolver("SPASS");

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
	return Solvers[solverId].checks.hasOwnProperty(checkId);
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
