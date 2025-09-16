const InputHandler = require('./InputHandler');

class MouseWheelHandler extends InputHandler {
  constructor (visualization) {
    super(visualization);

    this.getVisualizationElement().addEventListener('wheel', this.onWheel.bind(this));
  }

  onWheel (event) {
    if (this.getModel() && this.getView() && event.deltaY) {
      if (event.altKey) {
        if (event.deltaY < 0) {
          this.getVisualization().zoomInDepth();
        } else {
          this.getVisualization().zoomOutDepth();
        }
      } else {
        if (event.deltaY < 0) {
          this.getVisualization().zoomInScale();
        } else {
          this.getVisualization().zoomOutScale();
        }
      }
    }
  }
}

module.exports = MouseWheelHandler;
