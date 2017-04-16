const fs = require("fs");
const tmp = require("tmp");

tmp.setGracefulCleanup();

exports.write = function (content) {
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

exports.delete = function (path) {
	fs.unlink(path, () => {
		// intentionally left blank
	});
};
