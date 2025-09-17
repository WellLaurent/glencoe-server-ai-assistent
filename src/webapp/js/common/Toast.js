const iziToast = require('izitoast');

const glencoe = require('../../../lib/glencoe-lib');
const Common = glencoe.Common;
const Event = glencoe.Event;

const Detector = require('./Detector');

const DEFAULT_CONFIGURATION = {
  animateInside: false,
  close: !Detector.isMobileDevice(),
  color: 'regular',
  position: Detector.isMobileDevice() ? 'bottomCenter' : 'bottomRight',
  progressBar: true,
  theme: 'dark',
  timeout: 15000,
  transitionIn: 'fadeInUp',
  transitionInMobile: 'fadeInUp',
  transitionOut: 'fadeOutRight',
  transitionOutMobile: 'fadeOutRight'
};

exports.MAXIMAL_IDENTIFIER_LENGTH = 25;

exports.show = function (message, title = '', options = null) {
  if (message) {
    iziToast.show(getConfiguration(message, title, options));
  }
};

exports.showError = function (message, title = '', options = null) {
  options = options || {};
  options.error = true;

  exports.show(message, title, options);
};

exports.showDialog = function (message, title = '', buttons = [], options = null) {
  if (message) {
    iziToast.show(getDialogConfiguration(message, title, buttons, options));
  }
};

exports.showModalDialog = function (message, title = '', buttons = [], options = null) {
  if (message) {
    Event.emit('overlay.show');
    iziToast.show(getModalDialogConfiguration(message, title, buttons, options));
  }
};

function getConfiguration (message, title, options) {
  const configuration = Common.cloneJSON(DEFAULT_CONFIGURATION, {
    message: parseEscape(options) ? Common.escape(message) : message,
    title: Common.escape(Common.truncateTextToLength(title, exports.MAXIMAL_IDENTIFIER_LENGTH))
  });

  setTimeout(options, configuration);
  setError(options, configuration);
  setPreformatted(options, configuration);

  return configuration;
}

function getDialogConfiguration (message, title, buttons, options) {
  const configuration = getConfiguration(message, title, options);

  configuration.class = 'dialog';
  configuration.close = false;

  if (Array.isArray(buttons) && buttons.length > 0) {
    configuration.buttons = buttons;
  }

  return configuration;
}

function getModalDialogConfiguration (message, title, buttons, options) {
  if (Array.isArray(buttons) && buttons.length === 0 && !Detector.isMobileDevice()) {
    buttons = [
      [`<button class="cta">${t('Close')}</button>`, function (instance, toast) {
        exports.hide(toast);
      }]
    ];
  }

  options = options || {};
  options.timeout = false;

  const configuration = getDialogConfiguration(message, title, buttons, options);

  configuration.class = 'modalDialog';
  configuration.position = 'center';
  configuration.closeOnEscape = true;

  configuration.color = 'centered';
  setError(options, configuration);

  configuration.onOpening = () => { Event.emit('overlay.showmodal'); };
  configuration.onClosing = () => { Event.emit('overlay.hidemodal'); };

  return configuration;
}

function parseEscape (options) {
  return options ? (typeof options.escape === 'boolean' ? options.escape : !!options.escape) : true;
}

function setTimeout (options, configuration) {
  const timeout = options && options.timeout;

  if (Common.isPositiveInteger(timeout)) {
    configuration.timeout = timeout;
  } else if (timeout === false) {
    configuration.timeout = false;
    configuration.progressBar = false;
  }

  return configuration;
}

function setError (options, configuration) {
  const error = options ? (typeof options.error === 'boolean' ? options.error : !!options.error) : false;
  if (error) {
    configuration.color = 'error';
  }
  return configuration;
}

function setPreformatted (options, configuration) {
  const preformatted = options ? (typeof options.preformatted === 'boolean' ? options.preformatted : !!options.preformatted) : false;
  if (preformatted) {
    configuration.class = 'preformatted';
  }
  return configuration;
}

exports.hide = function (toast = document.querySelector('.iziToast')) {
  if (toast) {
    iziToast.hide({}, toast);
  }
};

exports.hideAll = function () {
  iziToast.destroy();
};
