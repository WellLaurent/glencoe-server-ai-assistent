const Bowser = require('bowser');

const browser = Bowser.getParser(window.navigator.userAgent);

const MOBILE_PLATFORM_TYPES = new Set(['mobile', 'tablet']);

exports.isMobileDevice = function () {
  return MOBILE_PLATFORM_TYPES.has(browser.getPlatformType()) || isSafariOnIPadOS();
};

function isSafariOnIPadOS () {
  return browser.getBrowserName().toLowerCase() === 'safari' && navigator.maxTouchPoints > 1;
}

exports.supportsFullscreen = function () {
  return document.fullscreenEnabled || document.webkitFullscreenEnabled || document.mozFullScreenEnabled || document.msFullscreenEnabled;
};
