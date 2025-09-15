const nodemailer = require('nodemailer');

const I18N = require('./I18N');

const MAX_MAILS_PER_ADDRESS = 10;
const RESET_TIME_MINUTES = 60;

const counter = new Map();

let smtp = null;
let from = null;

exports.setup = function (configuration) {
  const options = {
    host: configuration.host,
    port: configuration.port
  };

  if (configuration.username && configuration.password) {
    options.auth = {
      user: configuration.username,
      pass: configuration.password
    };
  }

  smtp = nodemailer.createTransport(options);

  from = configuration.from;
};

exports.sendActivateAccountLink = function (request, to, activationCode, callback) {
  send(request, to, I18N.t(request, 'ActivationMail.subject'), I18N.t(request, 'ActivationMail.text_link', { link: `${request.headers.origin}/webapp/#!activateAccount/${encodeURI(to)}/${activationCode}` }), callback);
};

exports.sendResetPasswordLink = function (request, to, securityCode, callback) {
  send(request, to, I18N.t(request, 'ResetMail.subject'), I18N.t(request, 'ResetMail.text_link', { link: `${request.headers.origin}/webapp/#!resetPassword/${encodeURI(to)}/${securityCode}` }), callback);
};

function send (request, to, subject, text, callback) {
  if (!(smtp && from)) {
    callback(new Error(I18N.t(request, 'MailSetupFailed')), null);
  } else if (!checkCounter(to)) {
    callback(new Error(I18N.t(request, 'MaxNumberRequestsReached')), null);
  } else {
    smtp.sendMail({
      from,
      to,
      subject: `Glencoe: ${subject}`,
      text: `${text}${buildSignature(request)}`
    }, error => {
      if (error) {
        callback(error, null);
      } else {
        updateCounter(to);
        callback(null, null);
      }
    });
  }
}

function checkCounter (to) {
  const value = counter.get(to);
  return !value || value < MAX_MAILS_PER_ADDRESS;
}

function updateCounter (to) {
  const value = counter.get(to);

  if (value) {
    counter.set(to, value + 1);
  } else {
    counter.set(to, 1);

    setTimeout(() => {
      counter.delete(to);
    }, RESET_TIME_MINUTES * 60 * 1000);
  }
}

function buildSignature (request) {
  return I18N.t(request, 'Mail.signature_link', { link: `${request.headers.origin}/webapp/md/LEGAL}` });
}
