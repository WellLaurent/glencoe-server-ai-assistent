class Table {
	constructor(name, columns) {
		this.name = name;
		this.columns = new Set(columns);
	}

	get name() {
		return this.name;
	}

	createSQL(type, columnsToSelect, columnsWithValues, whereValues, whereClause) {
		switch (type) {
			case Table.CREATE: return this.createCREATE();
			case Table.INSERT: return this.createINSERT(columnsWithValues);
			case Table.SELECT: return this.createSELECT(columnsToSelect, whereValues, whereClause);
			case Table.UPDATE: return this.createUPDATE(columnsWithValues, whereValues, whereClause);
			case Table.DELETE: return this.createDELETE(whereValues, whereClause);
			default: throw new Error(`Unknown type '${type}'`);
		}
	}

	createCREATE() {
		let sql = `CREATE TABLE IF NOT EXISTS ${this.name} (`;

		for (let column of this.columns) {
			sql += column.toSQL() + ",";
		}
		sql = removeTrailingComma(sql);
		sql += ")";

		return sql;
	}

	createINSERT(columnsWithValues) {
		let sql = "Insert into " + this.name;
		let sqlColumns = "(";
		let sqlValues = "Values (";
		let nextValueNumber = 1;
		let values = [];

		for (let [column, value] of columnsWithValues) {
			if ((typeof (value) !== "undefined") && (value !== null)) {
				sqlColumns += column + ",";
				sqlValues += "$" + nextValueNumber + ",";
				values.push(value);
				nextValueNumber++;
			}
		}

		sqlColumns = removeTrailingComma(sqlColumns) + ")";
		sqlValues = removeTrailingComma(sqlValues) + ")";
		sql += sqlColumns + sqlValues;

		return new Map([[sql, values]]);
	}

	createSELECT(columnsToSelect, whereValues, aWhereClause) {
		return this.createSELECTorDELETE(Table.SELECT, columnsToSelect, whereValues, aWhereClause);
	}

	createUPDATE(columnsWithValues, whereValues, aWhereClause) {
		let sql = "Update " + this.name + " Set ";
		let setClause = "";
		let whereClause = aWhereClause;
		let values = [];
		let nextValueNumber = 1;

		for (let [column, value] of columnsWithValues) {
			if ((typeof (value) !== "undefined") && (value !== null)) {
				setClause += column + " = $" + nextValueNumber + ",";
				values.push(value);
				nextValueNumber++;
			}
		}

		for (let [where, value] of whereValues) {
			if (whereClause !== "") {
				whereClause += " and " + where + " = $" + nextValueNumber;
			}
			else {
				whereClause += " Where " + where + " = $" + nextValueNumber;
			}

			values.push(value);
			nextValueNumber++;
		}

		setClause = removeTrailingComma(setClause);
		sql += setClause + whereClause;
		return new Map([[sql, values]]);
	}

	createDELETE(whereValues, aWhereClause) {
		return this.createSELECTorDELETE(Table.DELETE, "", whereValues, aWhereClause);
	}



	createSELECTorDELETE(type, columnsToSelect, whereValues, aWhereClause) {
		let sql = null;

		if (type === Table.SELECT) {
			sql = `SELECT ${columnsToSelect} FROM ${this.name}`;
		}
		else if (type === Table.DELETE)  {
			sql = `DELETE FROM ${this.name}`;
		}

		if (whereValues !== null && whereValues !== undefined) {
			let whereClauseWithValues = this.generateWhereClauseWithValues(whereValues, aWhereClause);

			let whereClause = whereClauseWithValues.keys().next().value;
			let values = whereClauseWithValues.values().next().value;

			return new Map([[sql + whereClause, values]]);
		}
		else {
			return sql + aWhereClause;
		}
	}

	generateWhereClauseWithValues(whereValues, aWhereClause) {
		let whereClause = aWhereClause;
		let nextValueNumber = 1;
		let values = [];

		for (let [column, value] of whereValues) {
			if (whereClause !== "") {
				whereClause += " and " + column + " = $" + nextValueNumber;
			}
			else {
				whereClause += " Where " + column + " = $" + nextValueNumber;
			}

			values.push(value);
			nextValueNumber++;
		}

		return new Map([[whereClause, values]]);
	}
}

function removeTrailingComma(str) {
	if (str[str.length - 1] === ",") {
		return str.substring(0, str.length - 1);
	}
	return str;
}

Table.CREATE = "CREATE";
Table.INSERT = "INSERT";
Table.SELECT = "SELECT";
Table.UPDATE = "UPDATE";
Table.DELETE = "DELETE";

module.exports = Table;
