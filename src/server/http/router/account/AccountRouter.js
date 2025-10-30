const { AuthenticationProvider, Common } = require('../../../../lib/glencoe-lib');

const FeatureModel = require('../../../db/dao/FeatureModel');
const LocalAuthRouter = require('./LocalAuthRouter');
const Logger = require('../../../Logger');
const Router = require('../Router');
const User = require('../../../db/dao/User');

const router = Router.create();

router.use('/local', LocalAuthRouter);

router.get('/', (_, response) => {
  Router.send(response, [AuthenticationProvider.LOCAL]);
});

router.get('/user', Router.checkAuthentication, async (request, response) => {
  try {
    const restoredUser = await User.restore(request.user);
    const featureModels = await FeatureModel.restoreAll(request.user);

    const user = Common.pick(restoredUser, 'authenticationProvider', 'id', 'email', 'settings');
    user.featureModels = featureModels;

    Router.send(response, user);
  } catch (error) {
    onError(response, error);
  }
});

router.delete('/user', Router.checkAuthentication, async (request, response) => {
  try {
    await User.delete(request.user);

    Logger.success(`Deleted account: ${request.user}`);

    Router.signOff(request);
    Router.sendStatus(response, 204);
  } catch (error) {
    onError(response, error);
  }
});

router.post('/settings', Router.checkAuthentication, async (request, response) => {
  try {
    await User.storeSettings(request.user, request.body);

    Router.send(response, request.body);
  } catch (error) {
    onError(response, error);
  }
});

router.post('/featuremodel', Router.checkAuthentication, async (request, response) => {
  try {
    await FeatureModel.store(new FeatureModel(request.user, request.body));

    Router.send(response, request.body);
  } catch (error) {
    onError(response, error);
  }
});

router.delete('/featuremodel/:id', Router.checkAuthentication, async (request, response) => {
  try {
    await FeatureModel.delete(request.user, request.params.id);

    Router.sendStatus(response, 204);
  } catch (error) {
    onError(response, error);
  }
});

router.get('/signoff', (request, response) => {
  try {
    Router.signOff(request);
    Router.redirect(response, Router.WEBAPP_ROUTE);
  } catch (error) {
    onError(response, error);
  }
});

function onError (response, error) {
  Logger.error(error.message);
  Router.send(response, { message: error.message }, 500);
}

module.exports = router;
