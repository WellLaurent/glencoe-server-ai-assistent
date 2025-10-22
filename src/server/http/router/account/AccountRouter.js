const AuthenticationProvider = require('../../../../lib/glencoe-lib').AuthenticationProvider;

const FeatureModel = require('../../../db/dao/FeatureModel');
const LocalAuthRouter = require('./LocalAuthRouter');
const Logger = require('../../../Logger');
const Router = require('../Router');
const User = require('../../../db/dao/User');

const providers = [AuthenticationProvider.LOCAL];

const router = Router.create();
router.use('/local', LocalAuthRouter);

router.get('/', (request, response) => {
  Router.send(response, providers);
});

router.get('/user', Router.checkAuthentication, async (request, response) => {
  try {
    const user = await User.restore(request.user);

    FeatureModel.restoreAll(request.user, (error, featureModels) => {
      if (error) {
        onError(response, error);
      } else {
        user.featureModels = featureModels;
        Router.send(response, user);
      }
    });
  } catch (error) {
    onError(response, error);
  }
});

router.delete('/user', Router.checkAuthentication, async (request, response) => {
  try {
    await User.delete(request.user);

    Logger.success(`Deleted account: ${request.user}`);

    Router.signOff(request);
    Router.send(response);
  } catch (error) {
    onError(response, error);
  }
});

router.post('/settings', Router.checkAuthentication, (request, response) => {
  User.storeSettings(request.user, request.body, createDefaultHandler(response));
});

router.post('/featuremodel', Router.checkAuthentication, (request, response) => {
  FeatureModel.store(new FeatureModel(request.user, request.body), createDefaultHandler(response));
});

router.delete('/featuremodel/:id', Router.checkAuthentication, (request, response) => {
  FeatureModel.delete(request.user, request.params.id, createDefaultHandler(response));
});

router.get('/signoff', (request, response) => {
  Router.signOff(request);
  Router.redirect(response, Router.WEBAPP_ROUTE);
});

function createDefaultHandler (response) {
  return error => {
    if (error) {
      onError(response, error);
    } else {
      Router.send(response);
    }
  };
}

function onError (response, error) {
  Logger.error(error.message);
  Router.send(response, error, 500);
}

module.exports = router;
