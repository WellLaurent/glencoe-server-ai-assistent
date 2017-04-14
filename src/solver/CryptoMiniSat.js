const Check = require("glencoe-lib").Check;

const CommonDIMACSSolver = require("./CommonDIMACSSolver");

const CMD = "cryptominisat";
const DEFAULT_ARGS = ["--verbosity=0"];

exports.name = "CryptoMiniSat";

exports.checks = {};

exports.checks[Check.CONSISTENCY] = function (formulae) {
	return CommonDIMACSSolver.checkConsistency(formulae, CMD, DEFAULT_ARGS);
};

exports.checks[Check.DEADFEATURES] = function (formulae) {
	return CommonDIMACSSolver.checkDeadFeatures(formulae, CMD, DEFAULT_ARGS);
};
