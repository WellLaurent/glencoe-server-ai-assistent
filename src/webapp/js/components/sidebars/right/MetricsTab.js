const BigNumber = require('bignumber.js');

const glencoe = require('../../../../../lib/glencoe-lib');
const Common = glencoe.Common;

const I18N = require('../../../I18N');
const SideBarTab = require('../SideBarTab');

class MetricsTab extends SideBarTab {
  constructor () {
    super('Metrics', 'speed', t('Metrics'));

    this.metrics = new Set([
      new glencoe.NumberOfFeatures(),
      new glencoe.NumberOfVariantFeatures(),
      new glencoe.NumberOfCommonFeatures(),
      new glencoe.NumberOfUniqueFeatures(),
      new glencoe.NumberOfDeadFeatures(),
      new glencoe.NumberOfOptionalFeatures(),
      new glencoe.NumberOfFalseOptionalFeatures(),
      new glencoe.NumberOfAtomicSets(),
      new glencoe.MaximalNumberOfChildren(),
      new glencoe.AverageNumberOfChildren(),
      new glencoe.NumberOfConstraints(),
      new glencoe.NumberOfSimpleConstraints(),
      new glencoe.NumberOfAdvancedConstraints(),
      new glencoe.MaximalNumberOfConstraints(),
      new glencoe.AverageNumberOfConstraints(),
      new glencoe.NumberOfConjectures(),
      new glencoe.NumberOfRejectedConjectures(),
      new glencoe.NumberOfPossibleConfigurations(),
      new glencoe.NumberOfConfigurations(),
      new glencoe.Variability(),
      new glencoe.PartialVariability(),
      new glencoe.Homogeneity(),
      new glencoe.Height(),
      new glencoe.Depth(),
      new glencoe.TransitiveClosureCardinality(),
      new glencoe.Impact(),
      new glencoe.Commonality()
    ]);

    this.buildChildren();
  }

  buildChildren () {
    super.buildChildren();

    this.appendTable();
  }

  appendTable () {
    const scrollContainer = document.createElement('div');
    scrollContainer.classList.add('scrollable');

    this.table = document.createElement('table');
    this.table.classList.add('metricsTable');

    this.appendTableBody();

    scrollContainer.appendChild(this.table);

    this.element.appendChild(scrollContainer);
  }

  appendTableBody () {
    const MAX_LENGTH_OF_SINGLE_ROW_VALUE = 10;

    const body = this.table.createTBody();
    let row = null;
    let cell = null;

    MetricsTab.FORMAT = {
      decimalSeparator: I18N.getDecimalSeparator()
    };

    for (const metric of this.metrics) {
      const formattedValue = MetricsTab.formatValue(metric.getValue());

      if (formattedValue.length > MAX_LENGTH_OF_SINGLE_ROW_VALUE) {
        row = body.insertRow();
        row.title = metric.getDescription();

        cell = document.createElement('td');
        cell.classList.add('two-rows-top');
        cell.colSpan = 2;
        cell.textContent = metric.getName();
        row.appendChild(cell);

        body.appendChild(row);

        row = body.insertRow();
        row.title = metric.getDescription();

        cell = document.createElement('td');
        cell.classList.add('two-rows-bottom');
        cell.colSpan = 2;
        cell.textContent = formattedValue;
        row.appendChild(cell);

        body.appendChild(row);
      } else {
        row = body.insertRow();
        row.title = metric.getDescription();

        cell = document.createElement('td');
        cell.textContent = metric.getName();
        row.appendChild(cell);

        cell = document.createElement('td');
        cell.textContent = formattedValue;
        row.appendChild(cell);

        body.appendChild(row);
      }
    }

    this.table.appendChild(body);
  }

  setModel (value) {
    if (value && !(value instanceof glencoe.FeatureModel)) {
      throw new TypeError("Argument 'value' must be of type 'FeatureModel'");
    }

    this.metrics.forEach(metric => metric.setModel(value));

    this.update();
  }

  setFeature (value) {
    if (value && !(value instanceof glencoe.Feature)) {
      throw new TypeError("Argument 'value' must be of type 'Feature'");
    }

    this.metrics.forEach(metric => metric.setFeature(value));

    this.update();
  }

  static formatValue (value) {
    const BIGNUM_DIV_MIN_DECIMALS = 16;
    const BIGNUM_DIV_MIN = new BigNumber(`1e-${BIGNUM_DIV_MIN_DECIMALS}`);
    const SIGNIFICANT_DECIMALS = 3;

    if (value === null) {
      return '';
    }

    if (BigNumber.isBigNumber(value) && value.isZero()) {
      return `< ${BIGNUM_DIV_MIN.toFixed(BIGNUM_DIV_MIN_DECIMALS)}`;
    }

    if (!BigNumber.isBigNumber(value)) {
      value = new BigNumber(value);
    }

    return Common.isInteger(value) ? Common.formatBigInteger(value) : value.toFormat(Math.abs(value.e) - 1 + SIGNIFICANT_DECIMALS, null, MetricsTab.FORMAT);
  }
}

module.exports = MetricsTab;
