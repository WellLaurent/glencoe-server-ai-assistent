const Navigo = require('navigo');

exports.setup = function (routes) {
  enrichWithIDs(routes);
  Object.freeze(routes);

  const router = new Navigo(null, true, '#!');
  defineCustomProperties(router, routes);

  registerRoutes(routes, router);

  router.resolve();

  return router;
};

function enrichWithIDs (routes) {
  for (const id in routes) {
    if (isRegularRoute(id)) {
      routes[id].id = id;
    }
  }
}

function defineCustomProperties (router, routes) {
  const ROUTES_PROPERTY = 'routes';

  if (ROUTES_PROPERTY in router) {
    throw new Error(`Property '${ROUTES_PROPERTY}' already exists`);
  } else {
    Object.defineProperty(router, ROUTES_PROPERTY, { get: () => routes });
  }

  const LAST_URL_RESOLVED_PROPERTY = 'lastURLResolved';

  if (LAST_URL_RESOLVED_PROPERTY in router) {
    throw new Error(`Property '${LAST_URL_RESOLVED_PROPERTY}' already exists`);
  } else {
    Object.defineProperty(router, LAST_URL_RESOLVED_PROPERTY, { get: () => router.lastRouteResolved().url });
  }
}

function registerRoutes (routes, router) {
  registerRegularRoutes(routes, router);
  registerErrorRoute(routes, router);
  registerDefaultRoute(routes, router);
}

function registerRegularRoutes (routes, router) {
  const regularHandlers = {};
  for (const id in routes) {
    if (isRegularRoute(id)) {
      const handler = routes[id].on;
      if (typeof handler === 'function') {
        regularHandlers[id] = handler;
      }
    }
  }
  if (Object.keys(regularHandlers).length) {
    router.on(regularHandlers);
  }
}

function registerErrorRoute (routes, router) {
  const errorRoute = routes.__error;
  if (typeof errorRoute === 'string' && typeof errorRoute.on === 'function') {
    router.notFound(errorRoute.on);
  }
}

function registerDefaultRoute (routes, router) {
  const defaultId = routes.__default;
  if (typeof defaultId === 'string') {
    const defaultRoute = routes[defaultId];
    if (typeof defaultRoute.on === 'function') {
      router.on(defaultRoute.on);
    }
  }
}

function isRegularRoute (id) {
  return !(id.startsWith('__'));
}
