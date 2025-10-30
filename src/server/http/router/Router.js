const express = require('express');

exports.WEBAPP_ROUTE = '/webapp';

exports.create = function () {
  return express.Router();
};

exports.createRedirect = function (location) {
  return (request, response) => {
    exports.redirect(response, location);
  };
};

exports.redirect = function (response, location) {
  response.redirect(301, location);
};

exports.send = function (response, body = undefined, statusCode = 200) {
  if (body === undefined) {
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
  request.logout(error => {
    if (error) {
      throw new Error(error.message);
    } else  {
      request.session.destroy();
    }
  });
};
