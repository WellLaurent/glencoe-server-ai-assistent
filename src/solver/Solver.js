const Check = require("glencoe-lib").Check;

const ChecksInterface = {};
ChecksInterface[Check.CONSISTENCY] = "Consistency";
ChecksInterface[Check.DEADFEATURES] = "Dead Features";
ChecksInterface[Check.DEADFEATUREEXISTENCE] = "Dead Feature Existence";
ChecksInterface[Check.POSSIBLECONFIGURATIONS] = "Possible Configurations";

const Solvers = {};
const SolversByCheck = {};
const SolversInterface = {};

function addSolver(name) {
	let solver = require(`./${name}`);
	if (!solver) {
		throw new Error(`Solver ${name} not found.`);
	}

	let solverId = name.toUpperCase();

	Solvers[solverId] = solver;

	SolversInterface[solverId] = {
		name: solver.name,
		checks: Object.keys(solver.checks)
	};

	for (let checkId of Object.keys(solver.checks)) {
		if (!SolversByCheck[checkId]) {
			SolversByCheck[checkId] = [];
		}
		SolversByCheck[checkId].push(solverId);
	}
}

addSolver("MapleCOMSPS");
addSolver("GlucoseSyrup");
addSolver("CryptoMiniSat");
addSolver("MiniSat");
addSolver("PicoSAT");
addSolver("Clasp");
addSolver("SPASS");

exports.getInterface = function () {
	return {
		checks: ChecksInterface,
		solvers: SolversInterface
	};
};

exports.check = function (solverId, checkId, modelId, formulae) {
	return new Promise((resolve, reject) => {
		let solver = Solvers[solverId];
		if (!solver) {
			reject({ message: `Solver ${solverId} is not supported.` });
		}
		if (!solver.checks.hasOwnProperty(checkId)) {
			reject({ message: `Solver does not support check ${checkId}.` });
		}

		let checkPromise = solver.checks[checkId](formulae);
		checkPromise.then(result => {
			resolve({
				result: result,
				solverId: solverId,
				checkId: checkId,
				modelId: modelId
			});
		}).catch(reason => {
			reject({
				message: reason.toString(),
				solverId: solverId,
				checkId: checkId,
				modelId: modelId
			});
		});
	});
};

exports.race = function (checkId, modelId, formulae) {
	let promises = [];
	for (let solverId of SolversByCheck[checkId]) {
		promises.push(exports.check(solverId, checkId, modelId, formulae));
	}
	return Promise.race(promises);
};
