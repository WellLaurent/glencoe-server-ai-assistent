const hammer = require('hammerjs');

const InputHandler = require('./InputHandler');

class GesturePinchHandler extends InputHandler {
  constructor (visualization) {
    super(visualization);

    this.gestures = new hammer.Manager(this.getVisualizationElement());

    this.gestures.add(new hammer.Pinch({
      pointers: 2,
      threshold: 0.05
    }));

    this.lastPinchEndZoom = this.getVisualization().getScaleZoomFactor();

    this.gestures.on('pinch', this.onPinch.bind(this));
    this.gestures.on('pinchend', this.onPinchEnd.bind(this));
  }

  onPinch (event) {
    if (this.getModel() && this.getView() && event.scale) {
      this.getVisualization().setScaleZoomFactor(this.lastPinchEndZoom * event.scale);
    }
  }

  onPinchEnd () {
    this.lastPinchEndZoom = this.getVisualization().getScaleZoomFactor();
  }
}

module.exports = GesturePinchHandler;
