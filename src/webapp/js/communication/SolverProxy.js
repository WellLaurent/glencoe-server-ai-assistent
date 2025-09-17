const glencoe = require('../../../lib/glencoe-lib');
const Analysis = glencoe.Analysis;
const FormulaField = glencoe.FormulaField;
const SolverError = glencoe.SolverError;

const EventEmitter = require('../common/EventEmitter');
const FetchUtils = require('./FetchUtils');
const Settings = require('../common/Settings');

const ROUTE_PREFIX = '/solver';
const ROUTE_EXECUTE_ANALYSIS = `${ROUTE_PREFIX}/analysis`;
const ROUTE_GET_PROOF = `${ROUTE_PREFIX}/proof`;
const ROUTE_EXECUTE_CONFIGURATION = `${ROUTE_PREFIX}/config`;
const ROUTE_CONVERT_TO_DIMACS = `${ROUTE_PREFIX}/dimacs`;

let listResult = null;
let listError = null;
let firstListRequest = true;

const SolverProxy = EventEmitter.extend(module.exports);

SolverProxy.fetchList = async function () {
  if (firstListRequest) {
    firstListRequest = false;

    try {
      const response = await fetch(ROUTE_PREFIX, FetchUtils.getConfig());
      listResult = await check(response);
      SolverProxy.emit(SolverProxy.LIST_SUCCESS, listResult);
    } catch (solverError) {
      listError = solverError;
      SolverProxy.emit(SolverProxy.LIST_ERROR, listError);
    }
  } else if (listResult) {
    SolverProxy.emit(SolverProxy.LIST_SUCCESS, listResult);
  } else if (listError) {
    SolverProxy.emit(SolverProxy.LIST_ERROR, listError);
  }
};

SolverProxy.executeAnalysis = async function (featureModel, analysisId) {
  if (!(featureModel instanceof glencoe.FeatureModel)) {
    throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
  }
  if (!Object.values(Analysis).includes(analysisId)) {
    throw new TypeError("Argument 'analysisId' must be of type 'Analysis'");
  }

  const formulae = {
    [FormulaField.VARIABLES]: featureModel.getFormula(FormulaField.VARIABLES),
    [FormulaField.SPASS]: featureModel.getFormula(FormulaField.SPASS)
  };

  if (analysisId === Analysis.CONJECTURES) {
    formulae[FormulaField.CONJECTURES] = featureModel.getFormula(FormulaField.CONJECTURES);
  }

  const body = {
    solverId: Settings.get(Settings.PREFERRED_SOLVER),
    analysisId,
    modelId: featureModel.getId(),
    formulae
  };

  SolverProxy.emit(SolverProxy.ANALYSIS_REQUEST, body);

  try {
    const response = await fetch(ROUTE_EXECUTE_ANALYSIS, FetchUtils.getConfig('POST', JSON.stringify(body)));
    const result = await check(response);
    SolverProxy.emit(SolverProxy.ANALYSIS_SUCCESS, result);
  } catch (solverError) {
    SolverProxy.emit(SolverProxy.ANALYSIS_ERROR, solverError);
  }
};

SolverProxy.getProof = async function (featureModel, analysisId, input) {
  if (!(featureModel instanceof glencoe.FeatureModel)) {
    throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
  }

  if (!Object.values(Analysis).includes(analysisId)) {
    throw new TypeError("Argument 'analysisId' must be of type 'Analysis'");
  }

  let conjecture = null;
  if (analysisId === Analysis.DEADFEATURES) {
    if (!(input instanceof glencoe.Feature)) {
      throw new TypeError("Argument 'data' must be of type 'Feature'");
    }
    conjecture = `not(${input.getIndex().toString()})`;
  } else if (analysisId === Analysis.CONJECTURES) {
    if (!(input instanceof glencoe.Conjecture)) {
      throw new TypeError("Argument 'data' must be of type 'Conjecture'");
    }
    const conjectureFormulae = featureModel.getFormula(FormulaField.CONJECTURES);
    conjecture = conjectureFormulae[input.getId()];
  } else {
    throw new Error(`Analysis '${analysisId}' is not supported`);
  }

  const formulae = {
    [FormulaField.SPASS]: featureModel.getFormula(FormulaField.SPASS)
  };

  const body = {
    modelId: featureModel.getId(),
    analysisId,
    conjecture,
    formulae
  };

  SolverProxy.emit(SolverProxy.PROOF_REQUEST, body);

  try {
    const response = await fetch(ROUTE_GET_PROOF, FetchUtils.getConfig('POST', JSON.stringify(body)));
    const result = await check(response);
    result.input = input;
    SolverProxy.emit(SolverProxy.PROOF_SUCCESS, result);
  } catch (solverError) {
    SolverProxy.emit(SolverProxy.PROOF_ERROR, solverError);
  }
};

SolverProxy.executeConfiguration = async function (configuration) {
  if (!(configuration instanceof glencoe.Configuration)) {
    throw new TypeError("Argument 'configuration' must be of type 'Configuration'");
  }

  const featureModel = configuration.getModel();

  const body = {
    mode: configuration.getMode(),
    modelId: featureModel.getId(),
    configurationId: configuration.getId(),
    formulae: configuration.getFormulae()
  };

  SolverProxy.emit(SolverProxy.CONFIGURATION_REQUEST, body);

  try {
    const response = await fetch(ROUTE_EXECUTE_CONFIGURATION, FetchUtils.getConfig('POST', JSON.stringify(body)));
    const result = await check(response);
    SolverProxy.emit(SolverProxy.CONFIGURATION_SUCCESS, result);
  } catch (solverError) {
    SolverProxy.emit(SolverProxy.CONFIGURATION_ERROR, solverError);
  }
};

SolverProxy.convertToDIMACS = async function (featureModel) {
  if (!(featureModel instanceof glencoe.FeatureModel)) {
    throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
  }

  const formulae = {
    [FormulaField.VARIABLES]: featureModel.getFormula(FormulaField.VARIABLES),
    [FormulaField.SPASS]: featureModel.getFormula(FormulaField.SPASS)
  };

  const body = {
    modelId: featureModel.getId(),
    formulae
  };

  SolverProxy.emit(SolverProxy.DIMACS_REQUEST, body);

  try {
    const response = await fetch(ROUTE_CONVERT_TO_DIMACS, FetchUtils.getConfig('POST', JSON.stringify(body)));
    const result = await check(response);
    featureModel.getFormulae()[FormulaField.DIMACS] = result.result;
    SolverProxy.emit(SolverProxy.DIMACS_SUCCESS, result);
  } catch (solverError) {
    SolverProxy.emit(SolverProxy.DIMACS_ERROR, solverError);
  }
};

async function check (response) {
  const body = await response.clone().json();
  if (!response.ok) {
    throw new SolverError(body.message || response.statusText, body.modelId, body.configurationId);
  }
  return body;
}

SolverProxy.LIST_SUCCESS = 'GLENCOE_SOLVERPROXY_LIST_SUCCESS';
SolverProxy.LIST_ERROR = 'GLENCOE_SOLVERPROXY_LIST_ERROR';

SolverProxy.ANALYSIS_REQUEST = 'GLENCOE_SOLVERPROXY_ANALYSIS_REQUEST';
SolverProxy.ANALYSIS_SUCCESS = 'GLENCOE_SOLVERPROXY_ANALYSIS_SUCCESS';
SolverProxy.ANALYSIS_ERROR = 'GLENCOE_SOLVERPROXY_ANALYSIS_ERROR';

SolverProxy.PROOF_REQUEST = 'GLENCOE_SOLVERPROXY_PROOF_REQUEST';
SolverProxy.PROOF_SUCCESS = 'GLENCOE_SOLVERPROXY_PROOF_SUCCESS';
SolverProxy.PROOF_ERROR = 'GLENCOE_SOLVERPROXY_PROOF_ERROR';

SolverProxy.CONFIGURATION_REQUEST = 'GLENCOE_SOLVERPROXY_CONFIGURATION_REQUEST';
SolverProxy.CONFIGURATION_SUCCESS = 'GLENCOE_SOLVERPROXY_CONFIGURATION_SUCCESS';
SolverProxy.CONFIGURATION_ERROR = 'GLENCOE_SOLVERPROXY_CONFIGURATION_ERROR';

SolverProxy.DIMACS_REQUEST = 'GLENCOE_SOLVERPROXY_DIMACS_REQUEST';
SolverProxy.DIMACS_SUCCESS = 'GLENCOE_SOLVERPROXY_DIMACS_SUCCESS';
SolverProxy.DIMACS_ERROR = 'GLENCOE_SOLVERPROXY_DIMACS_ERROR';
