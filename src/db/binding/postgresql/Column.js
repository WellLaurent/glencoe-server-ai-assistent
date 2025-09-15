class Column {
  constructor (name, type, constraints = null) {
    this.name = name;
    this.type = type;
    this.constraints = constraints;

    this.definition = `"${name}" ${type}`;
    if (constraints) {
      this.definition += ` ${constraints}`;
    }
  }
}

module.exports = Column;
