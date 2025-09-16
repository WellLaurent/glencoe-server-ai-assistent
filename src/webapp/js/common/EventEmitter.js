const EventEmitter = require('events');

exports.extend = function (object) {
  const emitter = new EventEmitter();

  object.once = function (eventName, listener) {
    emitter.once(eventName, listener);
    return object;
  };

  object.on = function (eventName, listener) {
    emitter.on(eventName, listener);
    return object;
  };

  object.emit = function (eventName, ...args) {
    emitter.emit(eventName, ...args);
    return object;
  };

  object.removeAllListeners = function (eventName) {
    emitter.removeAllListeners(eventName);
    return object;
  };

  return object;
};
