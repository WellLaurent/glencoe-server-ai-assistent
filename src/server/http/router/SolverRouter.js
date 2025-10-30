const Logger = require('../../Logger');
const Router = require('./Router');
const SolverFarm = require('../../solver/SolverFarm');

const router = Router.create();

router.get('/', (_, response) => {
  Router.send(response, SolverFarm.getList());
});

router.post('/analysis', async (request, response) => {
  const input = request.body;

  if (!input.solverId) {
    input.message = "Property 'solverId' not found";
    Router.send(response, input, 400);
    return;
  }
  if (!input.analysisId) {
    input.message = "Property 'analysisId' not found";
    Router.send(response, input, 400);
    return;
  }
  if (!input.modelId) {
    input.message = "Property 'modelId' not found";
    Router.send(response, input, 400);
    return;
  }
  if (!input.formulae) {
    input.message = "Property 'formulae' not found";
    Router.send(response, input, 400);
    return;
  }

  Logger.log(`Analysis request:\t${input.modelId} / ${input.solverId} / ${input.analysisId}`);

  try {
    const output = await SolverFarm.executeAnalysis(input.solverId, input.analysisId, input.modelId, input.formulae);
    Logger.success(`Analysis success:\t${input.modelId} / ${input.solverId} / ${input.analysisId}: ${JSON.stringify(output.result)}`);
    Router.send(response, output);
  } catch (error) {
    Logger.error(`Analysis fail:   \t${input.modelId} / ${input.solverId} / ${input.analysisId}: ${error.message}`);
    Router.send(response, error, 500);
  }
});

router.post('/proof', async (request, response) => {
  const input = request.body;

  if (!input.modelId) {
    input.message = "Property 'modelId' not found";
    Router.send(response, input, 400);
    return;
  }
  if (!input.analysisId) {
    input.message = "Property 'analysisId' not found";
    Router.send(response, input, 400);
    return;
  }
  if (!input.conjecture) {
    input.message = "Property 'conjecture' not found";
    Router.send(response, input, 400);
    return;
  }
  if (!input.formulae) {
    input.message = "Property 'formulae' not found";
    Router.send(response, input, 400);
    return;
  }

  Logger.log(`Proof request:\t${input.modelId} / ${input.analysisId} / ${input.conjecture}`);

  try {
    const output = await SolverFarm.getProof(input.modelId, input.analysisId, input.conjecture, input.formulae);
    Logger.success(`Proof success:\t${input.modelId} / ${input.analysisId} / ${input.conjecture}: Proof with length ${output.result.length} found`);
    Router.send(response, output);
  } catch (error) {
    Logger.error(`Proof fail:   \t${input.modelId} / ${input.analysisId} / ${input.conjecture}: ${error.message}`);
    Router.send(response, error, 500);
  }
});

router.post('/config', async (request, response) => {
  const input = request.body;

  if (!input.mode) {
    input.message = "Property 'mode' not found";
    Router.send(response, input, 400);
    return;
  }
  if (!input.modelId) {
    input.message = "Property 'modelId' not found";
    Router.send(response, input, 400);
    return;
  }
  if (!input.configurationId) {
    input.message = "Property 'configurationId' not found";
    Router.send(response, input, 400);
    return;
  }
  if (!input.formulae) {
    input.message = "Property 'formulae' not found";
    Router.send(response, input, 400);
    return;
  }

  Logger.log(`Config request:\t${input.modelId} / ${input.configurationId} / ${input.mode}`);

  try {
    const output = await SolverFarm.executeConfiguration(input.mode, input.modelId, input.configurationId, input.formulae);
    Logger.success(`Config success:\t${input.modelId} / ${input.configurationId} / ${input.mode}: ${output.result.status}`);
    Router.send(response, output);
  } catch (error) {
    Logger.error(`Config fail:   \t${input.modelId} / ${input.configurationId} / ${input.mode}: ${error.message}`);
    Router.send(response, error, 500);
  }
});

router.post('/dimacs', async (request, response) => {
  const input = request.body;

  if (!input.modelId) {
    input.message = "Property 'modelId' not found";
    Router.send(response, input, 400);
    return;
  }
  if (!input.formulae) {
    input.message = "Property 'formulae' not found";
    Router.send(response, input, 400);
    return;
  }

  Logger.log(`DIMACS request:\t${input.modelId}`);

  try {
    const output = await SolverFarm.convertToDIMACS(input.modelId, input.formulae);
    Logger.success(`DIMACS success:\t${input.modelId}: ${output.result.substring(0, output.result.indexOf('\n'))}…`);
    Router.send(response, output);
  } catch (error) {
    Logger.error(`DIMACS fail:   \t${input.modelId}: ${error.message}`);
    Router.send(response, error, 500);
  }
});

module.exports = router;
