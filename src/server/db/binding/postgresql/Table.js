const PK_CONSTRAINT_SUFFIX = '_PK';

class Table {
  constructor (name, columns, primaryKeys) {
    this.name = name;
    this.columns = columns;
    this.primaryKeys = primaryKeys;
  }

  getCreateStatement () {
    return `CREATE TABLE IF NOT EXISTS "${this.name}" (${this.columns.map(column => column.definition).join(',')},CONSTRAINT "${this.name}${PK_CONSTRAINT_SUFFIX}" PRIMARY KEY(${this.primaryKeys.map(primaryKey => `"${primaryKey}"`).join(',')}));`;
  }

  getSelectStatement (selectColumns = null, conditionColumns = null) {
    let columnsClause = '*';
    if (selectColumns) {
      columnsClause = `(${selectColumns.map(column => `"${column.name}"`).join(',')})`;
    }

    let conditionClause = '';
    if (conditionColumns) {
      conditionClause = ' WHERE ';

      let valueIndex = 1;
      for (const column of conditionColumns) {
        conditionClause += `"${column}"=$${valueIndex++} AND`;
      }
      conditionClause = removeTrailingAND(conditionClause);
    }

    return `SELECT ${columnsClause} FROM "${this.name}"${conditionClause};`;
  }

  getUpsertStatement () {
    const columnsClause = `(${this.columns.map(column => `"${column.name}"`).join(',')})`;

    let valuesClause = '(';
    let setClause = '';

    let valueIndex = 1;
    for (const column of this.columns) {
      valuesClause += `$${valueIndex},`;
      setClause += `"${column.name}"=$${valueIndex},`;
      valueIndex++;
    }

    valuesClause = removeTrailingComma(valuesClause);
    valuesClause += ')';
    setClause = removeTrailingComma(setClause);

    return `INSERT INTO "${this.name}" ${columnsClause} VALUES ${valuesClause} ON CONFLICT ON CONSTRAINT "${this.name}${PK_CONSTRAINT_SUFFIX}" DO UPDATE SET ${setClause};`;
  }

  getInsertStatement () {
    const columnsClause = `(${this.columns.map(column => `"${column.name}"`).join(',')})`;

    let valuesClause = '(';
    for (let i = 1, n = this.columns.length; i <= n; i++) {
      valuesClause += `$${i},`;
    }
    valuesClause = removeTrailingComma(valuesClause);
    valuesClause += ')';

    return `INSERT INTO "${this.name}" ${columnsClause} VALUES ${valuesClause};`;
  }

  getUpdateStatement (updateColumns, conditionColumns = null) {
    let columnsClause = '';
    let valueIndex = 1;
    for (const column of updateColumns) {
      columnsClause += `"${column}"=$${valueIndex++},`;
    }
    columnsClause = removeTrailingComma(columnsClause);

    let conditionClause = '';
    if (conditionColumns) {
      conditionClause = ' WHERE ';

      for (const column of conditionColumns) {
        conditionClause += `"${column}"=$${valueIndex++} AND`;
      }
      conditionClause = removeTrailingAND(conditionClause);
    }

    return `UPDATE "${this.name}" SET ${columnsClause}${conditionClause};`;
  }

  getDeleteStatement (conditionColumns = null) {
    let conditionClause = '';
    if (conditionColumns) {
      conditionClause = ' WHERE ';

      let valueIndex = 1;
      for (const column of conditionColumns) {
        conditionClause += `"${column}"=$${valueIndex++} AND`;
      }
      conditionClause = removeTrailingAND(conditionClause);
    }

    return `DELETE FROM "${this.name}"${conditionClause};`;
  }
}

function removeTrailingComma (str) {
  return removeTrailingString(str, ',');
}

function removeTrailingAND (str) {
  return removeTrailingString(str, ' AND');
}

function removeTrailingString (str, postfix) {
  return str.slice(-postfix.length) === postfix ? str.substring(0, str.length - postfix.length) : str;
}

module.exports = Table;
