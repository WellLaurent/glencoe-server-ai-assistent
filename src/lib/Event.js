const EVENT_LISTENERS = new Map();

let locked = false;

exports.lock = function () {
  locked = true;
};

exports.on = function (event, callback) {
  addEventListener(event, callback, false);
};

exports.once = function (event, callback) {
  addEventListener(event, callback, true);
};

function addEventListener (event, callback, callOnce) {
  if (!EVENT_LISTENERS.has(event)) {
    EVENT_LISTENERS.set(event, new Set());
  }
  EVENT_LISTENERS.get(event).add(new EventListener(event, callback, callOnce));
}

function removeEventListener (event, eventListener) {
  if (EVENT_LISTENERS.has(event)) {
    EVENT_LISTENERS.get(event).delete(eventListener);
  }
}

exports.emit = function (event, ...args) {
  if (locked) {
    return;
  }

  if (EVENT_LISTENERS.has(event)) {
    for (const eventListener of EVENT_LISTENERS.get(event)) {
      eventListener.call(args);
    }
    for (const eventListener of EVENT_LISTENERS.get(event)) {
      if (eventListener.isDone()) {
        removeEventListener(event, eventListener);
      }
    }
  }
};

class EventListener {
  constructor (event, callback, callOnce) {
    this.event = event;
    this.callback = callback;
    this.callOnce = callOnce;
    this.called = false;
  }

  call (args) {
    if (!this.isDone()) {
      this.callback(...args);
    }

    this.called = true;
  }

  isDone () {
    return this.callOnce && this.called;
  }
}
