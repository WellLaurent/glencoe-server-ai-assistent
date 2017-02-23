const Check = require("glencoe-lib").Check;

const CommonDIMACSSolver = require("./CommonDIMACSSolver");

const CMD = "minisat";
const DEFAULT_ARGS = ["-verb=0"];

exports.name = "MiniSat";

exports.checks = {};

exports.checks[Check.CONSISTENCY] = function checkConsistency(formulae) {
	return CommonDIMACSSolver.checkConsistency(formulae, CMD, DEFAULT_ARGS);
};

exports.checks[Check.DEADFEATURES] = function checkDeadFeatures(formulae) {
	return CommonDIMACSSolver.checkDeadFeatures(formulae, CMD, DEFAULT_ARGS);
};
