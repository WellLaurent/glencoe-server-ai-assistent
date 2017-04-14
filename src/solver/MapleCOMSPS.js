const Check = require("glencoe-lib").Check;

const CommonDIMACSSolver = require("./CommonDIMACSSolver");

const CMD = "maplecomsps";
const DEFAULT_ARGS = ["-verb=0"];

exports.name = "MapleCOMSPS";

exports.checks = {};

exports.checks[Check.CONSISTENCY] = function (formulae) {
	return CommonDIMACSSolver.checkConsistency(formulae, CMD, DEFAULT_ARGS);
};

exports.checks[Check.DEADFEATURES] = function (formulae) {
	return CommonDIMACSSolver.checkDeadFeatures(formulae, CMD, DEFAULT_ARGS);
};
