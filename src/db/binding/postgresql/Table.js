const PK_CONSTRAINT_SUFFIX = "_PK";

class Table {
	constructor(name, columns, primaryKeys) {
		this.name = name;
		this.columns = columns;
		this.primaryKeys = primaryKeys;
	}

	getCreateStatement() {
		return `CREATE TABLE IF NOT EXISTS "${this.name}" (${this.columns.map(column => column.definition).join(",")},CONSTRAINT "${this.name}${PK_CONSTRAINT_SUFFIX}" PRIMARY KEY(${this.primaryKeys.map(primaryKey => `"${primaryKey}"`).join(",")}));`;
	}

	getSelectStatement(columnNames = null, conditionParams = null) {
		let columnsClause = "*";
		if (columnNames) {
			columnsClause = `(${columnNames.map(column => `"${column.name}"`).join(",")})`;
		}

		let conditionClause = "";
		if (conditionParams) {
			conditionClause = " WHERE";

			let valueIndex = 1;
			for (let paramName of conditionParams) {
				conditionClause += `"${paramName}"=$${valueIndex++} AND`;
			}
			conditionClause = removeTrailingAND(conditionClause);
		}

		return `SELECT ${columnsClause} FROM "${this.name}"${conditionClause};`;
	}

	getUpsertStatement(columnNames) {
		let columnsClause = `(${this.columns.map(column => `"${column.name}"`).join(",")})`;

		let valuesClause = "(";
		for (let i = 1, n = this.columns.length; i <= n; i++) {
			valuesClause += `$${i},`;
		}
		valuesClause = removeTrailingComma(valuesClause);
		valuesClause += ")";

		let setClause = "";
		let valueIndex = 1;
		for (let columnName of columnNames) {
			setClause += `"${columnName}"=$${valueIndex++},`;
		}
		setClause = removeTrailingComma(setClause);

		return `INSERT INTO "${this.name}" ${columnsClause} VALUES ${valuesClause} ON CONFLICT ON CONSTRAINT "${this.name}${PK_CONSTRAINT_SUFFIX}" DO UPDATE SET ${setClause};`;
	}

	getInsertStatement() {
		let columnsClause = `(${this.columns.map(column => `"${column.name}"`).join(",")})`;

		let valuesClause = "(";
		for (let i = 1, n = this.columns.length; i <= n; i++) {
			valuesClause += `$${i},`;
		}
		valuesClause = removeTrailingComma(valuesClause);
		valuesClause += ")";

		return `INSERT INTO "${this.name}" ${columnsClause} VALUES ${valuesClause};`;
	}

	getUpdateStatement(columnNames, conditionParams = null) {
		let columnsClause = "";

		let valueIndex = 1;
		for (let columnName of columnNames) {
			columnsClause += `"${columnName}"=$${valueIndex++},`;
		}
		columnsClause = removeTrailingComma(columnsClause);

		let conditionClause = "";
		if (conditionParams) {
			conditionClause = " WHERE ";

			for (let paramName of conditionParams) {
				conditionClause += `"${paramName}"=$${valueIndex++} AND`;
			}
			conditionClause = removeTrailingAND(conditionClause);
		}

		return `UPDATE "${this.name}" SET ${columnsClause}${conditionClause};`;
	}

	getDeleteStatement(conditionParams = null) {
		let conditionClause = "";
		if (conditionParams) {
			conditionClause = " WHERE";

			let valueIndex = 1;
			for (let paramName of conditionParams) {
				conditionClause += `"${paramName}"=${valueIndex++} AND`;
			}
			conditionClause = removeTrailingAND(conditionClause);
		}

		return `DELETE FROM "${this.name}"${conditionClause};`;
	}
}

function removeTrailingComma(str) {
	return removeTrailingString(str, ",");
}

function removeTrailingAND(str) {
	return removeTrailingString(str, " AND");
}

function removeTrailingString(str, postfix) {
	return str.slice(-postfix.length) === postfix ? str.substring(0, str.length - postfix.length) : str;
}

module.exports = Table;
