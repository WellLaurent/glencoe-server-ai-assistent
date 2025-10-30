const express = require('express');

exports.WEBAPP_ROUTE = '/webapp';

exports.create = function () {
  return express.Router();
};

exports.checkAuthentication = function (request, response, next) {
  if (request.isAuthenticated()) {
    next();
  } else {
    exports.sendStatus(response, 401);
  }
};

exports.send = function (response, body = undefined, statusCode = 200) {
  if (body === undefined) {
    exports.sendStatus(response, statusCode);
  } else {
    response.status(statusCode).send(body);
  }
};

exports.sendStatus = function (response, statusCode = 200) {
  response.sendStatus(statusCode);
};

exports.sendText = function (response, text, statusCode = 200) {
  response.status(statusCode).type('text/plain').send(text);
};

exports.createRedirect = function (location) {
  return (_, response) => {
    exports.redirect(response, location);
  };
};

exports.redirect = function (response, location) {
  response.redirect(301, location);
};

exports.signOff = function (request) {
  request.logout(error => {
    if (error) {
      throw new Error(error.message);
    } else {
      request.session.destroy();
    }
  });
};
