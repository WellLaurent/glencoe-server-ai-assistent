const FileSaver = require('file-saver');
const sanitizeFilename = require('sanitize-filename');

exports.downloadTextFile = function (fileContent, fileName, mimeType) {
  fileName = sanitizeFilename(fileName);
  FileSaver.saveAs(exports.createFile(fileContent, fileName, mimeType), fileName, true);
};

exports.downloadFile = function (file, fileName) {
  FileSaver.saveAs(file, sanitizeFilename(fileName));
};

exports.createFile = function (fileContent, fileName, mimeType) {
  return new File([fileContent], fileName, { type: mimeType });
};
