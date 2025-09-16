const EventEmitter = require('events');

const Buffer = require('buffer/').Buffer;

class Importer extends EventEmitter {
  constructor () {
    super();

    this.models = new Set();
  }

  getModels () {
    return this.models;
  }

  import (buffer) {
    if (ArrayBuffer && buffer instanceof ArrayBuffer) {
      buffer = Buffer.from(buffer);
    }

    this.models.clear();

    return buffer;
  }
}

Importer.COMPLETE = 'GLENCOE_IMPORTER_COMPLETE';
Importer.ERROR = 'GLENCOE_IMPORTER_ERROR';

module.exports = Importer;
