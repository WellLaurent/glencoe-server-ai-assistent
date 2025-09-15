const chalk = require('chalk');

const FORMAT = '%s\t%s\t%s';

exports.log = function (message, addContext = true) {
  log(message, addContext);
};

exports.success = function (message, addContext = true) {
  log(message, addContext, chalk.green);
};

exports.error = function (message, addContext = true) {
  log(message, addContext, chalk.red, console.error);
};

function log (message, addContext = true, colorFunction = null, logFunction = console.log) {
  if (typeof colorFunction === 'function') {
    message = colorFunction(message);
  }

  if (addContext) {
    logFunction(FORMAT, new Date().toUTCString(), process.pid, message);
  } else {
    logFunction(message);
  }
}
