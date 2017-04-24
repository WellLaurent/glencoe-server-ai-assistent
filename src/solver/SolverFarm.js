const Check = require("glencoe-lib").Check;

const ChecksInterface = {};
ChecksInterface[Check.CONSISTENCY] = "Consistency";
ChecksInterface[Check.DEADFEATURES] = "Dead Features";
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

addSolver("PicoSAT");
addSolver("MiniSat");
addSolver("MapleCOMSPS");
addSolver("CryptoMiniSat");
addSolver("Glucose");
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
		let data = {
			solverId: solverId,
			checkId: checkId,
			modelId: modelId
		};

		let solver = Solvers[solverId];
		if (!solver) {
			data.message = `Solver ${solverId} is not supported.`;
			reject(data);
		}

		// fall back to another solver if the selected
		// solver does not support the selected check
		if (!solver.checks.hasOwnProperty(checkId)) {
			solverId = SolversByCheck[checkId][0];
			solver = Solvers[solverId];

			data.solverId = solverId;
		}

		console.dir(solver.checks[checkId]);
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

exports.race = function (checkId, modelId, formulae) {
	let promises = [];
	for (let solverId of SolversByCheck[checkId]) {
		promises.push(exports.check(solverId, checkId, modelId, formulae));
	}
	return Promise.race(promises);
};
