const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaType = glencoe.FormulaType;

const Clasp = require("./binding/Clasp");
const CryptoMiniSat = require("./binding/CryptoMiniSat");
const FMSAT = require("./binding/FMSAT");
const Glucose = require("./binding/Glucose");
const MapleCOMSPS = require("./binding/MapleCOMSPS");
const MiniC2D = require("./binding/MiniC2D");
const MiniSat = require("./binding/MiniSat");
const PicoSAT = require("./binding/PicoSAT");
const SPASS = require("./binding/SPASS");

const TIMEOUT = 90000;
const TIMEOUT_MESSAGE = "Timeout exceeded.";

const NUMBER_OF_VARIABLES_OF_LARGE_MODEL = 15;

const Solvers = {};
const SolversSupportingCheck = {};

const SolverInfo = {};
const CheckInfo = new Set();

const picoSat = new PicoSAT();
const miniSat = new MiniSat();
const mapleCOMSPS = new MapleCOMSPS();
const cryptoMiniSat = new CryptoMiniSat();
const glucose = new Glucose();
const clasp = new Clasp();
const spass = new SPASS();
const miniC2D = new MiniC2D();
const fmSat = new FMSAT();

addSolver(picoSat);
addSolver(miniSat);
addSolver(mapleCOMSPS);
addSolver(cryptoMiniSat);
addSolver(glucose);
addSolver(clasp);
addSolver(spass);
addSolver(miniC2D);
addSolver(fmSat);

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

	/* eslint-disable indent */
	return Promise.race([new Promise((resolve, reject) => {
		if (!solverExists(solverId)) {
			data.message = `Solver ${solverId} does not exist.`;
			reject(data);
		}

		solverId = selectSolver(solverId, checkId, formulae);
		if (!solverId) {
			data.message = "No supporting solver found.";
			reject(data);
		}

		data.solverId = solverId;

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
	/* eslint-enable indent */
};

function solverExists(solverId) {
	return Solvers.hasOwnProperty(solverId);
}

function selectSolver(solverId, checkId, formulae) {
	if (!formulae.hasOwnProperty(FormulaType.DIMACS)) {
		solverId = spass.getId();
		if (checkId === Check.POSSIBLECONFIGURATIONS) {
			solverId = null;
		}
	}
	else {
		if (checkId === Check.POSSIBLECONFIGURATIONS && Object.keys(formulae[FormulaType.VARIABLES]).length > NUMBER_OF_VARIABLES_OF_LARGE_MODEL) {
			solverId = miniC2D.getId();
		}

		if (!solverSupportsCheck(solverId, checkId)) {
			solverId = getSolverSupportingCheck(checkId);
		}
	}

	return solverId;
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
