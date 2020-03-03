class Column {
	constructor(name, type, primaryKey = false, foreignKey = null, constraints = null) {
		this.name = name;
		this.type = type;
		this.primaryKey = primaryKey;
		this.foreignKey = foreignKey;
		this.constraints = constraints;

		this.definition = `${this.name} ${this.type} `;
		if (this.primaryKey) {
			this.definition += `PRIMARY KEY `;
		}
		else if (this.foreignKey) {
			this.definition += `${this.foreignKey} `;
		}
		if (this.constraints) {
			this.definition += this.constraints;
		}
		this.definition.trim();
	}
}

module.exports = Column;
