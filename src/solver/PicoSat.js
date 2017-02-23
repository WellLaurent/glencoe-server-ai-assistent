const Check = require("glencoe-lib").Check;

const CommonDIMACSSolver = require("./CommonDIMACSSolver");

const CMD = "picosat";

exports.name = "PicoSAT";

exports.checks = {};

exports.checks[Check.CONSISTENCY] = function (formulae) {
	return CommonDIMACSSolver.checkConsistency(formulae, CMD);
};

exports.checks[Check.DEADFEATURES] = function (formulae) {
	return CommonDIMACSSolver.checkDeadFeatures(formulae, CMD);
};

exports.checks[Check.POSSIBLECONFIGURATIONS] = function (formulae) {
	return CommonDIMACSSolver.checkPossibleConfigurations(formulae, CMD, ["--all"]);
};
