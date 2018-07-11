const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const Common = glencoe.Common;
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
const Z3 = require("./binding/Z3");

const TIMEOUT = 90000;

const NUMBER_OF_VARIABLES_OF_LARGE_MODEL = 15;

const Solvers = new Map();
const SolversSupportingCheck = new Map();

const SolverInfo = new Map();
const CheckInfo = new Set();

const picoSat = new PicoSAT();
const miniSat = new MiniSat();
const mapleCOMSPS = new MapleCOMSPS();
const cryptoMiniSat = new CryptoMiniSat();
const glucose = new Glucose();
const clasp = new Clasp();
const spass = new SPASS();
const z3 = new Z3();
const miniC2D = new MiniC2D();
const fmSat = new FMSAT();

addSolver(picoSat);
addSolver(miniSat);
addSolver(mapleCOMSPS);
addSolver(cryptoMiniSat);
addSolver(glucose);
addSolver(clasp);
addSolver(spass);
addSolver(z3);
addSolver(miniC2D);
addSolver(fmSat);

function addSolver(solver) {
	let solverId = solver.getId();

	if (Solvers.has(solverId)) {
		throw new Error(`Solver '${this.getName()}' already added.`);
	}

	Solvers.set(solverId, solver);
	SolverInfo.set(solverId, {
		name: solver.getName(),
		checks: solver.getSupportedChecks()
	});

	for (let checkId of solver.getSupportedChecks()) {
		addCheck(solverId, checkId);
	}
}

function addCheck(solverId, checkId) {
	CheckInfo.add(checkId);

	if (!SolversSupportingCheck.has(checkId)) {
		SolversSupportingCheck.set(checkId, new Set());
	}
	SolversSupportingCheck.get(checkId).add(solverId);
}

exports.getList = function () {
	return {
		solvers: Common.mapToObject(SolverInfo),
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

		return executeCheckWithTimeout(solverId, checkId, formulae).then(result => {	// eslint-disable-line consistent-return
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
	return Solvers.has(solverId);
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
	return solverExists(solverId) && getSolver(solverId).supportsCheck(checkId);
}

function getSolver(solverId) {
	return solverExists(solverId) ? Solvers.get(solverId) : null;
}

function getSolverSupportingCheck(checkId) {
	return SolversSupportingCheck.has(checkId) ? SolversSupportingCheck.get(checkId).values().next().value : null;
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
