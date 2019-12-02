// colmuns = set[column]
class Table {
	constructor(tableName, columns) {
		this.tableName = tableName;
		this.columns = columns;
	}

	get getTableName() {
		return this.tableName;
	}

	get tableSQL() {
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
}

module.exports = Table;

