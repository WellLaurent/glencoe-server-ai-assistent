class Column {
	constructor(columnName, type, PK = "", FK = "", condition = "") {
		this.columnName = columnName;
		this.type = type;
		this.PK = PK;
		this.FK = FK;
		this.condition = condition;
	}

	get columnSQL() {
		let SQL = this.columnName + " " + this.type + " ";

		if (this.PK !== "") {
			SQL += this.PK + " ";
		}
		else if (this.FK !== "") {
			SQL += this.FK + " ";
		}

		if (this.condition !== "") {
			SQL += this.condition;
		}

		return SQL;
	}
}

module.exports = Column;
