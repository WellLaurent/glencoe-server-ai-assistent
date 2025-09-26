/* eslint prefer-promise-reject-errors: "off" */

const httpContext = require('express-http-context'); // must be the first required module

const glencoe = require('../../lib/glencoe-lib');
const Analysis = glencoe.Analysis;
const Common = glencoe.Common;
const ConfigurationMode = glencoe.ConfigurationMode;
const FormulaField = glencoe.FormulaField;

const I18N = require('../I18N');
const License = require('../License');
const SharpSATSolver = require('./SharpSATSolver');

const Clasp = require('./binding/Clasp');
const Microsat = require('./binding/Microsat');
const MiniC2D = require('./binding/MiniC2D');
const MiniSat = require('./binding/MiniSat');
const PicoSAT = require('./binding/PicoSAT');
const SPASS = require('./binding/SPASS');
const SPUR = require('./binding/SPUR');

exports.TIMEOUT = 60000;

const NUMBER_OF_VARIABLES_OF_LARGE_MODEL = 15;

const SOLVERS = new Map();
const SHARPSAT_SOLVERS = new Set();
const SOLVERS_SUPPORTING_ANALYSIS = new Map();

const SOLVER_INFO = new Map();

const microsat = new Microsat();
const spass = new SPASS(exports.TIMEOUT);

addSolver(new MiniSat());
addSolver(new PicoSAT());
addSolver(microsat);
addSolver(new SPUR());
addSolver(new MiniC2D());
addSolver(spass);
addSolver(new Clasp());

function addSolver (solver) {
  const solverId = solver.id;

  if (SOLVERS.has(solverId)) {
    throw new Error(`Solver '${solverId}' already added`);
  }

  SOLVERS.set(solverId, solver);
  SOLVER_INFO.set(solverId, {
    name: solver.name,
    analyses: Array.from(solver.supportedAnalyses)
  });

  if (solver instanceof SharpSATSolver) {
    SHARPSAT_SOLVERS.add(solver);
  }

  for (const analysisId of solver.supportedAnalyses) {
    addAnalysis(solverId, analysisId);
  }
}

function addAnalysis (solverId, analysisId) {
  if (!SOLVERS_SUPPORTING_ANALYSIS.has(analysisId)) {
    SOLVERS_SUPPORTING_ANALYSIS.set(analysisId, new Set());
  }
  SOLVERS_SUPPORTING_ANALYSIS.get(analysisId).add(solverId);
}

exports.getList = function () {
  return {
    solvers: Common.mapToObject(SOLVER_INFO),
    analyses: [Analysis.CONSISTENCY, Analysis.COMMONFEATURES, Analysis.UNIQUEFEATURES, Analysis.DEADFEATURES, Analysis.COMMONALITIES, Analysis.ATOMICSETS, Analysis.CONJECTURES, Analysis.POSSIBLECONFIGURATIONS]
  };
};

exports.executeAnalysis = function (solverId, analysisId, modelId, formulae) {
  const data = {
    solverId,
    analysisId,
    modelId
  };

  const userLocale = httpContext.get(I18N.CONTEXT);

  return executePromiseWithTimeout(new Promise((resolve, reject) => {
    if (!License.isValid()) {
      reject(I18N.t(userLocale, 'InvalidLicense'));
      return;
    }

    if (!analysisExists(analysisId)) {
      reject(`Analysis '${analysisId}' does not exist`);
      return;
    }

    solverId = data.solverId = selectSolver(solverId, analysisId, formulae);
    if (!solverId) {
      reject('No supporting solver found');
      return;
    }

    (solverId !== spass.id ? addDIMACS(formulae, Analysis.requiresEquivalencePreservation(analysisId)) : Promise.resolve(formulae)).then(formulae => {
      return getSolver(solverId).executeAnalysis(analysisId, formulae);
    }).then(result => {
      resolve(result);
    }).catch(reason => {
      reject(reason);
    });
  })).then(result => {
    data.result = result;
    return Promise.resolve(data);
  }).catch(reason => {
    data.message = reason;
    return Promise.reject(data);
  });
};

function solverExists (solverId) {
  return SOLVERS.has(solverId);
}

function analysisExists (analysisId) {
  return Object.values(Analysis).includes(analysisId);
}

function modeExists (mode) {
  return Object.values(ConfigurationMode).includes(mode);
}

function selectSolver (solverId, analysisId, formulae) {
  if (Analysis.requiresEquivalencePreservation(analysisId) && Object.keys(formulae[FormulaField.VARIABLES]).length > NUMBER_OF_VARIABLES_OF_LARGE_MODEL) {
    const solver = SOLVERS.get(solverId);
    if (!(solver && SHARPSAT_SOLVERS.has(solver))) {
      solverId = SHARPSAT_SOLVERS.values().next().value.id;
    }
  }

  if (!solverSupportsAnalysis(solverId, analysisId)) {
    solverId = getSolverSupportingAnalysis(analysisId);
  }

  return solverId;
}

function solverSupportsAnalysis (solverId, analysisId) {
  return solverExists(solverId) && getSolver(solverId).supportsAnalysis(analysisId);
}

function getSolver (solverId) {
  return solverExists(solverId) ? SOLVERS.get(solverId) : null;
}

function getSolverSupportingAnalysis (analysisId) {
  return SOLVERS_SUPPORTING_ANALYSIS.has(analysisId) ? SOLVERS_SUPPORTING_ANALYSIS.get(analysisId).values().next().value : null;
}

function addDIMACS (formulae, preserveEquivalence = false) {
  return spass.toDIMACS(formulae, !preserveEquivalence).then(dimacs => {
    formulae[FormulaField.DIMACS] = dimacs;
    return Promise.resolve(formulae);
  });
}

exports.getProof = function (modelId, analysisId, conjecture, formulae) {
  const data = {
    modelId,
    analysisId,
    conjecture
  };

  return executePromiseWithTimeout(spass.getProof(formulae, conjecture).then(result => {
    data.result = result;
    return Promise.resolve(data);
  }).catch(reason => {
    data.message = reason;
    return Promise.reject(data);
  }));
};

exports.executeConfiguration = function (mode, modelId, configurationId, formulae) {
  const data = {
    mode,
    modelId,
    configurationId
  };

  const userLocale = httpContext.get(I18N.CONTEXT);

  return executePromiseWithTimeout(new Promise((resolve, reject) => {
    if (!License.isValid()) {
      reject(I18N.t(userLocale, 'InvalidLicense'));
      return;
    }

    if (!modeExists(mode)) {
      reject(`Configuration mode '${mode}' does not exist`);
      return;
    }

    if (mode !== ConfigurationMode.AUTOMATIC) {
      reject(`Configuration mode '${mode}' is not supported yet`);
      return;
    }

    addDIMACS(formulae, true).then(formulae => {
      return microsat.configure(formulae);
    }).then(result => {
      // do not override same user decisions
      const systemSelected = new Set(result.decisions.selected);
      for (const userSelectedVariable of formulae[FormulaField.USER_SELECTED_VARIABLES]) {
        systemSelected.delete(userSelectedVariable);
      }

      const systemDeselected = new Set(result.decisions.deselected);
      for (const userDeselectedVariable of formulae[FormulaField.USER_DESELECTED_VARIABLES]) {
        systemDeselected.delete(userDeselectedVariable);
      }

      result.decisions = {
        selected: Array.from(systemSelected),
        deselected: Array.from(systemDeselected)
      };
      return result;
    }).then(result => {
      // add user and system decided variables to DIMACS
      for (const userSelectedVariable of formulae[FormulaField.USER_SELECTED_VARIABLES]) {
        formulae[FormulaField.DIMACS] += `${userSelectedVariable} 0\n`;
      }
      for (const userDeselectedVariable of formulae[FormulaField.USER_DESELECTED_VARIABLES]) {
        formulae[FormulaField.DIMACS] += `-${userDeselectedVariable} 0\n`;
      }
      for (const systemSelectedVariable of result.decisions.selected) {
        formulae[FormulaField.DIMACS] += `${systemSelectedVariable} 0\n`;
      }
      for (const systemDeselectedVariable of result.decisions.deselected) {
        formulae[FormulaField.DIMACS] += `-${systemDeselectedVariable} 0\n`;
      }
      return result;
    }).then(result => {
      // add dead features to system deselected variables
      return getSolver(selectSolver(null, Analysis.DEADFEATURES, formulae)).executeAnalysis(Analysis.DEADFEATURES, formulae).then(deadFeatures => {
        const variables = formulae[FormulaField.VARIABLES];
        const userDeselectedVariables = formulae[FormulaField.USER_DESELECTED_VARIABLES];
        for (const deadFeature of deadFeatures) {
          const index = variables.indexOf(deadFeature);
          if (!userDeselectedVariables.includes(index)) {
            result.decisions.deselected.push(index);
          }
        }
        result.decisions.deselected = Array.from(new Set(result.decisions.deselected));
        return result;
      });
    }).then(result => {
      resolve(result);
    }).catch(reason => {
      reject(reason);
    });
  })).then(result => {
    data.result = result;
    return Promise.resolve(data);
  }).catch(reason => {
    data.message = reason;
    return Promise.reject(data);
  });
};

exports.convertToDIMACS = function (modelId, formulae) {
  const data = {
    modelId
  };

  return executePromiseWithTimeout(spass.toDIMACS(formulae).then(result => {
    data.result = result;
    return Promise.resolve(data);
  }).catch(reason => {
    data.message = reason;
    return Promise.reject(data);
  }));
};

function executePromiseWithTimeout (promise) {
  return Promise.race([promise, timeout()]);
}

function timeout () {
  const userLocale = httpContext.get(I18N.CONTEXT);

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      reject(I18N.t(userLocale, 'TimeoutExceeded'));
    }, exports.TIMEOUT);
  });
}
