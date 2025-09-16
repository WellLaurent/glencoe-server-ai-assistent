exports.getConfig = function (method = 'GET', body = null) {
  if (body && typeof body !== 'string') {
    throw new TypeError("Argument 'body' must be of type 'string'");
  }

  const config = {
    method,
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'Accept-Language': document.documentElement.lang // Importing I18N in order to use I18N.getLocale() leads to an execution order problem
    }
  };

  if (body) {
    config.body = body;
  }

  return config;
};
