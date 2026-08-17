function translate (key, options) {
  if (typeof window === 'object' && typeof window.t === 'function') {
    return window.t(key, options);
  }

  return key;
}

module.exports = translate;
