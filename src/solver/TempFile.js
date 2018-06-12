const fs = require("fs");

const tmp = require("tmp");

const Logger = require("../Logger");

tmp.setGracefulCleanup();

exports.create = function () {
	return tmp.tmpNameSync();
};

exports.write = function (content) {
	return new Promise((resolve, reject) => {
		let file = tmp.tmpNameSync();
		fs.writeFile(file, content, error => {
			if (error) {
				reject(error.message);
			}
			else {
				resolve(file);
			}
		});
	});
};

exports.delete = function (path) {
	fs.unlink(path, error => {
		if (error) {
			Logger.error(`Unable to delete temporary file: ${error.message}`);
		}
	});
};
