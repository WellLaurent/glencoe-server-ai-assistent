let analysisQueue = [];

exports.clear = function () {
  analysisQueue = [];
};

exports.add = function (featureModelId, analysisId) {
  analysisQueue.push([featureModelId, analysisId]);
};

exports.get = function () {
  return analysisQueue.shift();
};

exports.isEmpty = function () {
  return analysisQueue.length === 0;
};
