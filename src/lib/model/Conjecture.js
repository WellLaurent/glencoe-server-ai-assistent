const TermContainer = require('./term/TermContainer');

class Conjecture extends TermContainer {
  constructor (id, term) {
    super(id, term);

    this.status = null;
  }

  getStatus () {
    return this.status;
  }

  setStatus (value) {
    if (value && typeof value !== 'boolean') {
      throw new TypeError("Argument 'value' must be of type 'boolean'");
    }
    this.status = value;
  }
}

module.exports = Conjecture;
