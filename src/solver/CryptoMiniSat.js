const Check = require("glencoe-lib").Check;

const DIMACSSolver = require("./DIMACSSolver");

const CMD = "cryptominisat5";
const SOLVE_ARGS = ["--verb=0"];

exports.name = "CryptoMiniSat";

exports.checks = {};

exports.checks[Check.CONSISTENCY] = function (formulae) {
	return DIMACSSolver.checks[Check.CONSISTENCY](formulae, CMD, SOLVE_ARGS);
};

exports.checks[Check.DEADFEATURES] = function (formulae) {
	return DIMACSSolver.checks[Check.DEADFEATURES](formulae, CMD, SOLVE_ARGS);
};
