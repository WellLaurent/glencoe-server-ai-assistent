class Column {
	constructor(name, type, primaryKey = false, foreignKey = null, constraints = null) {
		this.name = name;
		this.type = type;
		this.primaryKey = primaryKey;
		this.foreignKey = foreignKey;
		this.constraints = constraints;
	}

	toSQL() {
		let sql = `${this.name} ${this.type} `;

		if (this.primaryKey) {
			sql += `PRIMARY KEY `;
		}
		else if (this.foreignKey) {
			sql += `${this.foreignKey} `;
		}

		if (this.constraints) {
			sql += this.constraints;
		}

		return sql.trim();
	}
}

module.exports = Column;
