const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaField = glencoe.FormulaField;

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

	return new Promise((resolve, reject) => {
		if (!solverExists(solverId)) {
			reject(`Solver '${solverId}' does not exist.`);
			return;
		}

		if (!checkExists(checkId)) {
			reject(`Check '${checkId}' does not exist.`);
			return;
		}

		solverId = data.solverId = selectSolver(solverId, checkId, formulae);
		if (!solverId) {
			reject("No supporting solver found.");
			return;
		}

		return addDIMACS(formulae).then(formulae => {	// eslint-disable-line consistent-return
			return executeCheckWithTimeout(solverId, checkId, formulae);
		}).then(result => {
			resolve(result);
		}).catch(reason => {
			reject(reason);
		});
	}).then(result => {
		data.result = result;
		return Promise.resolve(data);
	}).catch(reason => {
		data.message = reason;
		return Promise.reject(data);
	});
};

function solverExists(solverId) {
	return Solvers.hasOwnProperty(solverId);
}

function checkExists(checkId) {
	return Object.values(Check).includes(checkId);
}

function selectSolver(solverId, checkId, formulae) {
	if (checkId === Check.POSSIBLECONFIGURATIONS && Object.keys(formulae[FormulaField.VARIABLES]).length > NUMBER_OF_VARIABLES_OF_LARGE_MODEL) {
		solverId = miniC2D.getId();
	}

	if (!solverSupportsCheck(solverId, checkId)) {
		solverId = getSolverSupportingCheck(checkId);
	}

	return solverId;
}

function solverSupportsCheck(solverId, checkId) {
	return solverExists(solverId) ? getSolver(solverId).supportsCheck(checkId) : false;
}

function getSolver(solverId) {
	return solverExists(solverId) ? Solvers[solverId] : null;
}

function getSolverSupportingCheck(checkId) {
	let solversSupportingCheck = SolversSupportingCheck[checkId];

	return solversSupportingCheck ? solversSupportingCheck[0] : null;
}

function addDIMACS(formulae) {
	return new Promise((resolve, reject) => {
		if (formulae[FormulaField.DIMACS]) {
			resolve(formulae);
		}
		else {
			spassToDIMACS(formulae).then(dimacs => {
				formulae[FormulaField.DIMACS] = dimacs;
				resolve(formulae);
			}).catch(reason => {
				reject(reason);
			});
		}
	});
}

function spassToDIMACS(formulae) {
	return new Promise((resolve, reject) => {
		let spassFormulae = formulae[FormulaField.SPASS];
		if (!spassFormulae) {
			reject("No SPASS formula found.");
			return;
		}

		spass.toDIMACS(spassFormulae).then(dimacs => {
			resolve(dimacs);
		}).catch(reason => {
			reject(reason);
		});
	});
}

function executeCheckWithTimeout(solverId, checkId, formulae) {
	return Promise.race([getSolver(solverId).executeCheck(checkId, formulae), timeOut(TIMEOUT)]);
}

function timeOut(timeout) {
	return new Promise((resolve, reject) => {
		setTimeout(() => {
			reject("Timeout exceeded.");
		}, timeout);
	});
}

exports.convertToDIMACS = function (modelId, formulae) {
	let data = {
		modelId: modelId
	};

	return new Promise((resolve, reject) => {
		return spassToDIMACS(formulae).then(result => {
			data.result = result;
			resolve(data);
		}).catch(reason => {
			data.message = reason;
			reject(data);
		});
	});
};
