const fs = require("fs");
const tmp = require("tmp");

tmp.setGracefulCleanup();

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
	fs.unlink(path, () => {
		// file will not be deleted if no callback is given
	});
};
