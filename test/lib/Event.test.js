const { suite, test } = require('node:test');
const assert = require('node:assert');

const Event = require('../../src/lib/Event');

const EVENT_TYPE = 'TEST';
let counter = 0;

Event.on(EVENT_TYPE, () => {
  counter++;
});

Event.on(EVENT_TYPE, () => {
  counter++;
});

Event.once(EVENT_TYPE, () => {
  counter++;
});

suite('Event.emit()', () => {
  test('should not call event listeners for another event', () => {
    Event.emit('ANOTHER_EVENT');
    assert.strictEqual(counter, 0);
  });

  test('should call all listeners', () => {
    Event.emit(EVENT_TYPE);
    assert.strictEqual(counter, 3);
  });
});

suite('Event.on()', () => {
  test('should call all on-listeners a second and third time', () => {
    Event.emit(EVENT_TYPE);
    assert.strictEqual(counter, 5);

    Event.emit(EVENT_TYPE);
    assert.strictEqual(counter, 7);
  });
});

suite('Event.on()', () => {
  test('should call all once-listeners only once', () => {
    Event.once(EVENT_TYPE, () => {
      counter++;
    });

    Event.once(EVENT_TYPE, () => {
      counter++;
    });

    Event.emit(EVENT_TYPE);
    assert.strictEqual(counter, 11);

    Event.emit(EVENT_TYPE);
    assert.strictEqual(counter, 13);
  });
});
