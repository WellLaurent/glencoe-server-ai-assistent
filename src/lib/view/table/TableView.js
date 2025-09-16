const ConstraintDisplay = require('../ConstraintDisplay');
const TableFeatureNode = require('./TableFeatureNode');
const View = require('../View');

class TableView extends View {
  getName () {
    return 'Table';
  }

  getSupportedConstraintDisplayTypes () {
    return [ConstraintDisplay.SELECTIVE, ConstraintDisplay.TRANSITIVE, ConstraintDisplay.NONE];
  }

  render (featureModel, constraintDisplay, viewState) {
    super.render(featureModel, constraintDisplay, viewState);

    this.table = document.createElement('table');
    this.table.classList.add(this.getName());
    this.getElement().appendChild(this.table);

    this.table.appendChild(TableFeatureNode.getHeaderNode());

    this._createFeatureNodes(featureModel.getRoot());
  }

  _createFeatureNodes (feature, parentNode = null, childIndex = 0) {
    const featureNode = new TableFeatureNode(this, feature, parentNode, childIndex);
    featureNode.render();
    this.table.appendChild(featureNode.getElement());

    if (!this.getState().isFolded(feature)) {
      for (let i = 0, n = feature.getChildCount(); i < n; i++) {
        this._createFeatureNodes(feature.getChild(i), featureNode, i);
      }
    }

    return featureNode;
  }
}

module.exports = TableView;
