const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const Common = glencoe.Common;
const FormulaField = glencoe.FormulaField;

const SharpSATSolver = require("./SharpSATSolver");
const Clasp = require("./binding/Clasp");
const CryptoMiniSat = require("./binding/CryptoMiniSat");
const FMSAT = require("./binding/FMSAT");
const Glucose = require("./binding/Glucose");
const MapleCOMSPS = require("./binding/MapleCOMSPS");
const MiniC2D = require("./binding/MiniC2D");
const MiniSat = require("./binding/MiniSat");
const PicoSAT = require("./binding/PicoSAT");
const SPASS = require("./binding/SPASS");
const Z3 = require("./binding/Z3");

const TIMEOUT = 90000;

const NUMBER_OF_VARIABLES_OF_LARGE_MODEL = 15;

const SOLVERS = new Map();
const SHARPSAT_SOLVERS = new Set();
const SOLVERS_SUPPORTING_CHECK = new Map();

const SOLVER_INFO = new Map();
const CHECK_INFO = new Set();

const spass = new SPASS();

addSolver(new PicoSAT());
addSolver(new MiniSat());
addSolver(new MapleCOMSPS());
addSolver(new CryptoMiniSat());
addSolver(new Glucose());
addSolver(new FMSAT());
addSolver(spass);
addSolver(new Clasp());
addSolver(new Z3());
addSolver(new MiniC2D());

function addSolver(solver) {
	let solverId = solver.id;

	if (SOLVERS.has(solverId)) {
		throw new Error(`Solver '${solverId}' already added.`);
	}

	SOLVERS.set(solverId, solver);
	SOLVER_INFO.set(solverId, {
		name: solver.name,
		checks: Array.from(solver.supportedChecks)
	});

	if (solver instanceof SharpSATSolver) {
		SHARPSAT_SOLVERS.add(solver);
	}

	for (let checkId of solver.supportedChecks) {
		addCheck(solverId, checkId);
	}
}

function addCheck(solverId, checkId) {
	CHECK_INFO.add(checkId);

	if (!SOLVERS_SUPPORTING_CHECK.has(checkId)) {
		SOLVERS_SUPPORTING_CHECK.set(checkId, new Set());
	}
	SOLVERS_SUPPORTING_CHECK.get(checkId).add(solverId);
}

exports.getList = function () {
	return {
		solvers: Common.mapToObject(SOLVER_INFO),
		checks: Array.from(CHECK_INFO)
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

		return addDIMACS(formulae, checkId === Check.POSSIBLECONFIGURATIONS).then(formulae => {	// eslint-disable-line consistent-return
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
	return SOLVERS.has(solverId);
}

function checkExists(checkId) {
	return Object.values(Check).includes(checkId);
}

function selectSolver(solverId, checkId, formulae) {
	if (checkId === Check.POSSIBLECONFIGURATIONS && Object.keys(formulae[FormulaField.VARIABLES]).length > NUMBER_OF_VARIABLES_OF_LARGE_MODEL) {
		let solver = SOLVERS.get(solverId);
		if (!(solver && SHARPSAT_SOLVERS.has(solver))) {
			solverId = SHARPSAT_SOLVERS.values().next().value.id;
		}
	}

	if (!solverSupportsCheck(solverId, checkId)) {
		solverId = getSolverSupportingCheck(checkId);
	}

	return solverId;
}

function solverSupportsCheck(solverId, checkId) {
	return solverExists(solverId) && getSolver(solverId).supportsCheck(checkId);
}

function getSolver(solverId) {
	return solverExists(solverId) ? SOLVERS.get(solverId) : null;
}

function getSolverSupportingCheck(checkId) {
	return SOLVERS_SUPPORTING_CHECK.has(checkId) ? SOLVERS_SUPPORTING_CHECK.get(checkId).values().next().value : null;
}

function addDIMACS(formulae, preserveSharpSat) {
	return new Promise((resolve, reject) => {
		return spassToDIMACS(formulae, preserveSharpSat).then(dimacs => {
			formulae[FormulaField.DIMACS] = dimacs;
			resolve(formulae);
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
		return spassToDIMACS(formulae, false).then(result => {
			data.result = result;
			resolve(data);
		}).catch(reason => {
			data.message = reason;
			reject(data);
		});
	});
};

function spassToDIMACS(formulae, preserveSharpSat) {
	return new Promise((resolve, reject) => {
		let spassFormulae = formulae[FormulaField.SPASS];
		if (!spassFormulae) {
			reject("No SPASS formula found.");
			return;
		}

		spass.toDIMACS(spassFormulae, preserveSharpSat).then(dimacs => {
			resolve(dimacs);
		}).catch(reason => {
			reject(reason);
		});
	});
}
