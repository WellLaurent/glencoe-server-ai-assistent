const Logger = require('../../Logger');
const Router = require('./Router');
const SolverFarm = require('../../solver/SolverFarm');

const router = Router.create();

router.get('/', (request, response) => {
  Router.send(response, SolverFarm.getList());
});

router.post('/analysis', (request, response) => {
  const body = request.body;

  if (!body.solverId) {
    body.message = "Property 'solverId' not found";
    Router.send(response, body, 400);
    return;
  }
  if (!body.analysisId) {
    body.message = "Property 'analysisId' not found";
    Router.send(response, body, 400);
    return;
  }
  if (!body.modelId) {
    body.message = "Property 'modelId' not found";
    Router.send(response, body, 400);
    return;
  }
  if (!body.formulae) {
    body.message = "Property 'formulae' not found";
    Router.send(response, body, 400);
    return;
  }

  Logger.log(`Analysis request:\t${body.modelId} / ${body.solverId} / ${body.analysisId}`);

  SolverFarm.executeAnalysis(body.solverId, body.analysisId, body.modelId, body.formulae).then(data => {
    Logger.success(`Analysis success:\t${data.modelId} / ${data.solverId} / ${data.analysisId}: ${JSON.stringify(data.result)}`);
    Router.send(response, data);
  }).catch(data => {
    Logger.error(`Analysis fail:   \t${data.modelId} / ${data.solverId} / ${data.analysisId}: ${data.message}`);
    Router.send(response, data, 500);
  });
});

router.post('/proof', (request, response) => {
  const body = request.body;

  if (!body.modelId) {
    body.message = "Property 'modelId' not found";
    Router.send(response, body, 400);
    return;
  }
  if (!body.analysisId) {
    body.message = "Property 'analysisId' not found";
    Router.send(response, body, 400);
    return;
  }
  if (!body.conjecture) {
    body.message = "Property 'conjecture' not found";
    Router.send(response, body, 400);
    return;
  }
  if (!body.formulae) {
    body.message = "Property 'formulae' not found";
    Router.send(response, body, 400);
    return;
  }

  Logger.log(`Proof request:\t${body.modelId} / ${body.analysisId} / ${body.conjecture}`);

  SolverFarm.getProof(body.modelId, body.analysisId, body.conjecture, body.formulae).then(data => {
    Logger.success(`Proof success:\t${data.modelId} / ${data.analysisId} / ${data.conjecture}: Proof with length ${data.result.length} found`);
    Router.send(response, data);
  }).catch(data => {
    Logger.error(`Proof fail:   \t${data.modelId} / ${data.analysisId} / ${data.conjecture}: ${data.message}`);
    Router.send(response, data, 500);
  });
});

router.post('/config', (request, response) => {
  const body = request.body;

  if (!body.mode) {
    body.message = "Property 'mode' not found";
    Router.send(response, body, 400);
    return;
  }
  if (!body.modelId) {
    body.message = "Property 'modelId' not found";
    Router.send(response, body, 400);
    return;
  }
  if (!body.configurationId) {
    body.message = "Property 'configurationId' not found";
    Router.send(response, body, 400);
    return;
  }
  if (!body.formulae) {
    body.message = "Property 'formulae' not found";
    Router.send(response, body, 400);
    return;
  }

  Logger.log(`Config request:\t${body.modelId} / ${body.configurationId} / ${body.mode}`);

  SolverFarm.executeConfiguration(body.mode, body.modelId, body.configurationId, body.formulae).then(data => {
    Logger.success(`Config success:\t${data.modelId} / ${body.configurationId} / ${data.mode}: ${data.result.status}`);
    Router.send(response, data);
  }).catch(data => {
    Logger.error(`Config fail:   \t${data.modelId} / ${body.configurationId} / ${data.mode}: ${data.message}`);
    Router.send(response, data, 500);
  });
});

router.post('/dimacs', (request, response) => {
  const body = request.body;

  if (!body.modelId) {
    body.message = "Property 'modelId' not found";
    Router.send(response, body, 400);
    return;
  }
  if (!body.formulae) {
    body.message = "Property 'formulae' not found";
    Router.send(response, body, 400);
    return;
  }

  Logger.log(`DIMACS request:\t${body.modelId}`);

  SolverFarm.convertToDIMACS(body.modelId, body.formulae).then(data => {
    Logger.success(`DIMACS success:\t${data.modelId}: ${data.result.substring(0, data.result.indexOf('\n'))}…`);
    Router.send(response, data);
  }).catch(data => {
    Logger.error(`DIMACS fail:   \t${data.modelId}: ${data.message}`);
    Router.send(response, data, 500);
  });
});

module.exports = router;
