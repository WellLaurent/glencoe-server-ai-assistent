const express = require('express');

exports.WEBAPP_ROUTE = '/webapp';

exports.create = function () {
  return express.Router(); // eslint-disable-line new-cap
};

exports.createRedirect = function (location) {
  return (request, response) => {
    exports.redirect(location, response); // TODO: test
  };
};

exports.redirect = function (response, location) {
  response.redirect(301, location);
};

exports.send = function (response, body = undefined, statusCode = 200) {
  if (typeof body === 'undefined') {
    response.sendStatus(statusCode);
  } else {
    response.status(statusCode).send(body);
  }
};

exports.sendText = function (response, text, statusCode = 200) {
  response.status(statusCode).type('text/plain').send(text);
};

exports.checkAuthentication = function (request, response, next) {
  if (request.isAuthenticated()) {
    next();
  } else {
    response.sendStatus(401);
  }
};

exports.signOff = function (request) {
  request.logout();
  request.session.destroy();
};
