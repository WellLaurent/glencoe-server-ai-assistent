const Check = require("glencoe-lib").Check;

const CommonDIMACSSolver = require("./CommonDIMACSSolver");

const CMD = "minisat -verb=0";

exports.name = "MiniSat";

exports.checks = {};

exports.checks[Check.CONSISTENCY] = function checkConsistency(formulae) {
	return CommonDIMACSSolver.checkConsistency(formulae, CMD);
};

exports.checks[Check.DEADFEATURES] = function checkDeadFeatures(formulae) {
	return CommonDIMACSSolver.checkDeadFeatures(formulae, CMD);
};
