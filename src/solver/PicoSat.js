const Check = require("glencoe-lib").Check;

const CommonDIMACSSolver = require("./CommonDIMACSSolver");

const CMD = "picosat";

exports.name = "PicoSAT";

exports.checks = {};

exports.checks[Check.CONSISTENCY] = function checkConsistency(formulae) {
	return CommonDIMACSSolver.checkConsistency(formulae, CMD);
};

exports.checks[Check.DEADFEATURES] = function checkDeadFeatures(formulae) {
	return CommonDIMACSSolver.checkDeadFeatures(formulae, CMD);
};

exports.checks[Check.NUMBEROFPOSSIBLECONFIGURATIONS] = function checkNumberOfPossibleConfigurations(formulae) {
	return CommonDIMACSSolver.checkNumberOfPossibleConfigurations(formulae, `${CMD} --all`);
};
