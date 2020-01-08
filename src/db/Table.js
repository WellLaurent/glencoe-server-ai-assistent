// colmuns = set[column]
const StatementType = {
	create: 1,
	select: 2,
	insert: 3,
	update: 4,
	delete: 5
};

function removeLastCommaOfString(aString) {
	let out = aString;

	if (aString.lastIndexOf(",") === aString.length - 2) {
		out = aString.slice(0, -2);
	}

	return out;
}

class Table {
	constructor(tableName, columns) {
		this.tableName = tableName;
		this.columns = columns;
	}

	get getTableName() {
		return this.tableName;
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

	generateDeleteOrSelectSQL(type, columnsToSelect, whereValues, aWhereClause) {
		let sql = "";

		if (type === StatementType.select) {
			sql = "Select " + columnsToSelect + " From " + this.tableName;
		}
		else {
			sql = "Delete From " + this.tableName;
		}

		if ((typeof (whereValues) !== "undefined") && (whereValues !== null)) {
			let whereClauseWithValues = this.generateWhereClauseWithValues(whereValues, aWhereClause);
			let whereClause = whereClauseWithValues.keys().next().value;
			let values = whereClauseWithValues.values().next().value;
			return new Map([[sql + whereClause, values]]);
		}
		else {
			return sql + aWhereClause;
		}
	}

	generateCreateSQL() {
		let SQL = "Create Table If not Exists " + this.tableName + " (";
		let count = 0;

		for (let aColumn of this.columns) {
			if (count === this.columns.size - 1) {
				SQL += aColumn.columnSQL;
			}
			else {
				SQL += aColumn.columnSQL + ",";
			}

			count++;
		}

		return (SQL += ")");
	}

	generateInsertSQL(columnsWithValues) {
		let sql = "Insert into " + this.tableName;
		let sqlColumns = "(";
		let sqlValues = "Values (";
		let nextValueNumber = 1;
		let values = [];

		for (let [column, value] of columnsWithValues) {
			if ((typeof (value) !== "undefined") && (value !== null)) {
				sqlColumns += column + ", ";
				sqlValues += "$" + nextValueNumber + ", ";
				values.push(value);
				nextValueNumber++;
			}
		}

		sqlColumns = removeLastCommaOfString(sqlColumns) + ")";
		sqlValues = removeLastCommaOfString(sqlValues) + ")";
		sql += sqlColumns + sqlValues;
		return new Map([[sql, values]]);
	}

	generateSelectSQL(columnsToSelect, whereValues, aWhereClause) {
		return this.generateDeleteOrSelectSQL(StatementType.select, columnsToSelect, whereValues, aWhereClause);
	}

	generateDeleteSQL(whereValues, aWhereClause) {
		return this.generateDeleteOrSelectSQL(StatementType.delete, "", whereValues, aWhereClause);
	}

	generateUpdateSQL(columnsWithValues, whereValues, aWhereClause) {
		let sql = "Update " + this.tableName + " Set ";
		let setClause = "";
		let whereClause = aWhereClause;
		let values = [];
		let nextValueNumber = 1;

		for (let [column, value] of columnsWithValues) {
			if ((typeof (value) !== "undefined") && (value !== null)) {
				setClause += column + " = $" + nextValueNumber + ", ";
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

		setClause = removeLastCommaOfString(setClause);
		sql += setClause + whereClause;
		return new Map([[sql, values]]);
	}

	generateSQLStatement(type, columnsToSelect, columnsWithValues, whereValues, whereClause) {
		switch (type) {
			case StatementType.create: return this.generateCreateSQL();
			case StatementType.select: return this.generateSelectSQL(columnsToSelect, whereValues, whereClause);
			case StatementType.insert: return this.generateInsertSQL(columnsWithValues);
			case StatementType.update: return this.generateUpdateSQL(columnsWithValues, whereValues, whereClause);
			case StatementType.delete: return this.generateDeleteSQL(whereValues, whereClause);
			default:
				return "";
		}
	}
}

module.exports.StatementType = StatementType;
module.exports.Table = Table;

