class Table {
	constructor(name, columns) {
		this.name = name;
		this.columns = columns;
		this.columnNames = columns.map(column => column.name);
	}

	getCreateStatement() {
		let columnsDefinition = "";
		for (let column of this.columns) {
			columnsDefinition += `${column.definition},`;
		}

		return `CREATE TABLE IF NOT EXISTS ${this.name} (${removeTrailingComma(columnsDefinition)})`;
	}

	getSelectStatement(columnNames = null, conditionParams = null) {
		let columnsClause = "*";
		if (columnNames) {
			columnsClause = "(";

			for (let columnName of columnNames) {
				columnsClause += `${columnName},`;
			}
			columnsClause = removeTrailingComma(columnsClause);

			columnsClause += ")"
		}

		let conditionClause = "";
		if (conditionParams) {
			conditionClause = " WHERE";

			let valueIndex = 1;
			for (let paramName of conditionParams) {
				conditionClause += `${paramName}=%${valueIndex++} AND`;
			}
			conditionClause = removeTrailingAND(conditionClause);
		}

		return `SELECT ${columnsClause} FROM ${this.name}${conditionClause}`;
	}

	getInsertStatement() {
		let columnsClause = "(";
		let valuesClause = "(";

		for (let column of this.columns) {
			columnsClause += `${column.name},`;
			valuesClause += `%${valueIndex++},`;
		}
		columnsClause = removeTrailingComma(columnsClause);
		valuesClause = removeTrailingComma(valuesClause);

		columnsClause += ")"
		valuesClause += ")"

		return `INSERT INTO ${this.name} ${columnsClause} VALUES ${valuesClause}`;
	}

	getUpdateStatement(columnNames, conditionParams = null) {
		let columnsClause = "(";

		let valueIndex = 1;
		for (let columnName of columnNames) {
			columnsClause += `${columnName}=%${valueIndex++},`;
		}
		columnsClause = removeTrailingComma(columnsClause);

		columnsClause += ")"

		let conditionClause = "";
		if (conditionParams) {
			conditionClause = " WHERE";

			for (let paramName of conditionParams) {
				conditionClause += `${paramName}=%${valueIndex++} AND`;
			}
			conditionClause = removeTrailingAND(conditionClause);
		}

		return `UPDATE ${this.name} SET ${columnsClause}${conditionClause}`;
	}

	getDeleteStatement(conditionParams = null) {
		let conditionClause = "";
		if (conditionParams) {
			conditionClause = " WHERE";

			let valueIndex = 1;
			for (let paramName of conditionParams) {
				conditionClause += `${paramName}=${valueIndex++} AND`;
			}
			conditionClause = removeTrailingAND(conditionClause);
		}

		return `DELETE FROM ${this.name}${conditionClause}`;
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
	return str[str.length - 1] === "," ? str.substring(0, str.length - 1) : str;
}

function removeTrailingAND(str) {
	return str.slice(-4) === " AND" ? str.substring(0, str.length - 4) : str;
}

Table.INSERT = "INSERT";
Table.SELECT = "SELECT";
Table.UPDATE = "UPDATE";

module.exports = Table;
