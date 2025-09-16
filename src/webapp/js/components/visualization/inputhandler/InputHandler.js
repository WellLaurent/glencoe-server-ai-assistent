class InputHandler {
  constructor (visualization) {
    this.visualization = visualization;
  }

  getVisualization () {
    return this.visualization;
  }

  getVisualizationElement () {
    return this.getVisualization().getElement();
  }

  getModel () {
    return this.getVisualization().getModel();
  }

  getView () {
    return this.getVisualization().getView();
  }

  getViewElement () {
    return this.getView().getElement();
  }

  isConfiguring () {
    return this.getVisualization().getConfiguration() !== null;
  }

  getPointedFeature (event) {
    return this.getVisualization().getFeature(event.target);
  }
}

module.exports = InputHandler;
