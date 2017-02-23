const proc = require("child_process");
const glencoe = require("glencoe-lib");
const Check = glencoe.Check;
const FormulaType = glencoe.FormulaType;

const Common = require("../Common.js");

const CMD = "SPASS";
const DEFAULT_ARGS = ["-DocProof"];

exports.name = "SPASS";

exports.checks = {};

exports.checks[Check.DEADFEATUREEXISTENCE] = function (formulae) {
	const DISTANCE_TO_FIRST_PREDICATE = 12;
	const DISTANCE_TO_NEXT_PREDICATE = 6;
	const FILE_CONTENT_BEGIN = "list_of_formulae(conjectures). formula(or(";
	const FILE_CONTENT_END = ")). end_of_list. ";

	return new Promise((resolve, reject) => {
		let spass = formulae[FormulaType.SPASS];
		if (!spass) {
			reject("No SPASS formula found.");
		}

		let startPos = spass.indexOf("predicates") + DISTANCE_TO_FIRST_PREDICATE;
		let predicates = spass.slice(startPos, spass.indexOf(".", startPos));

		let i = 0;
		let nodes = [];
		while (i < predicates.length) {
			let node = "";
			while (predicates[i] !== ",") {
				node += predicates[i];
				i++;
			}
			nodes.push(node);
			i += DISTANCE_TO_NEXT_PREDICATE;
		}

		let stringToAdd = FILE_CONTENT_BEGIN;
		for (let node of nodes) {
			stringToAdd += `not(${node}), `;
		}
		stringToAdd = stringToAdd.substr(0, stringToAdd.length - 2);	// cut off last ', '
		stringToAdd += FILE_CONTENT_END;
		spass = [spass.slice(0, spass.length - DISTANCE_TO_FIRST_PREDICATE), stringToAdd, spass.slice(spass.length - DISTANCE_TO_FIRST_PREDICATE)].join("");

		Common.writeTempFile(spass).then(file => {
			solve(file, CMD, DEFAULT_ARGS).then(result => {
				Common.deleteFile(file);
				resolve(result);
			}).catch(reason => {
				Common.deleteFile(file);
				reject(reason);
			});
		}).catch(reason => {
			reject(reason);
		});
	});
};

function solve(file, cmd, args = []) {
	const PROOF_FOUND = "SPASS beiseite: Proof found";

	return new Promise((resolve, reject) => {
		proc.exec(`${cmd} ${args.join(" ")} ${file}`, (error, stdout) => {
			if (error) {
				reject(error.message);
			}
			else if (stdout.includes(PROOF_FOUND)) {
				resolve(true);
			}
			else {
				resolve(false);
			}
		});
	});
}
