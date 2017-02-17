const fs = require("fs");
const tmp = require("tmp");

tmp.setGracefulCleanup();

exports.writeTempFile = function (content) {
	return new Promise((resolve, reject) => {
		let file = tmp.tmpNameSync();
		fs.writeFile(file, content, error => {
			if (error) {
				reject(error.toString());
			}
			else {
				resolve(file);
			}
		});
	});
};

exports.deleteFile = function (path) {
	fs.unlink(path, () => {
		// intentionally left blank
	});
};
