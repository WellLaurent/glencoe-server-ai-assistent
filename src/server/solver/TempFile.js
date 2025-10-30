const fs = require('node:fs');

const tmp = require('tmp');

const Logger = require('../Logger');

tmp.setGracefulCleanup();

exports.write = function (content) {
  return new Promise((resolve, reject) => {
    tmp.tmpName((error, path) => {
      if (error) {
        reject(error.message);
      } else {
        fs.writeFile(path, content, error => {
          if (error) {
            reject(error.message);
          } else {
            resolve(path);
          }
        });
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
