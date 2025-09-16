const Analysis = {
  ATOMICSETS: 'ATOMICSETS',
  COMMONALITIES: 'COMMONALITIES',
  COMMONFEATURES: 'COMMONFEATURES',
  CONJECTURES: 'CONJECTURES',
  CONSISTENCY: 'CONSISTENCY',
  DEADFEATURES: 'DEADFEATURES',
  POSSIBLECONFIGURATIONS: 'POSSIBLECONFIGURATIONS',
  UNIQUEFEATURES: 'UNIQUEFEATURES'
};

Object.defineProperty(Analysis, 'requiresEquivalencePreservation', {
  enumerable: false,
  value: function (analysisId) {
    return analysisId === Analysis.COMMONALITIES || analysisId === Analysis.POSSIBLECONFIGURATIONS || analysisId === Analysis.UNIQUEFEATURES;
  }
});

module.exports = Object.freeze(Analysis);
