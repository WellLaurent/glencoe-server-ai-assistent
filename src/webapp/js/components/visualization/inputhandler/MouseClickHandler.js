const glencoe = require('../../../../../lib/glencoe-lib');
const FeatureDecision = glencoe.FeatureDecision;
const Point = glencoe.Point;

const Constants = require('../../Constants');
const InputHandler = require('./InputHandler');

class MouseClickHandler extends InputHandler {
  constructor (visualization) {
    super(visualization);

    this.resetLastMouseDownPosition();

    this.getVisualizationElement().addEventListener('mousedown', this.onMouseDown.bind(this));
    this.getVisualizationElement().addEventListener('mousemove', this.onMouseMove.bind(this));
    this.getVisualizationElement().addEventListener('mouseup', this.onMouseUp.bind(this));

    this.getVisualizationElement().addEventListener('contextmenu', event => {
      // allow secondary mouse click while configuring
      if (this.isConfiguring()) {
        event.preventDefault();
        this.onClick(event);
      }
    });
  }

  resetLastMouseDownPosition () {
    if (!this.lastMouseDownPosition) {
      this.lastMouseDownPosition = new Point();
    }
    this.lastMouseDownPosition.setX(-1);
    this.lastMouseDownPosition.setY(-1);
  }

  onMouseDown (event) {
    if (event.button === Constants.PRIMARY_MOUSE_BUTTON_ID && event.currentTarget.firstElementChild === this.getViewElement()) {
      this.lastMouseDownPosition.setX(event.clientX);
      this.lastMouseDownPosition.setY(event.clientY);

      this.getVisualization().startDrag(event.clientX, event.clientY);
    }
  }

  onMouseMove (event) {
    this.getVisualization().doDrag(event.clientX, event.clientY);
  }

  onMouseUp (event) {
    if (event.button === Constants.PRIMARY_MOUSE_BUTTON_ID) {
      // recognize primary mouse click manually
      if (this.mouseHasNotBeenMoved(event.clientX, event.clientY)) {
        this.onClick(event);
      }

      this.resetLastMouseDownPosition();

      this.getVisualization().endDrag();
    }
  }

  mouseHasNotBeenMoved (x, y) {
    return x === this.lastMouseDownPosition.getX() && y === this.lastMouseDownPosition.getY();
  }

  onClick (event) {
    const clickedFeature = this.getPointedFeature(event);
    if (clickedFeature) {
      if (this.isConfiguring() && !event.altKey) {
        this.getVisualization().editConfiguration(clickedFeature, event.button === Constants.PRIMARY_MOUSE_BUTTON_ID ? FeatureDecision.USER_SELECTED : FeatureDecision.USER_DESELECTED);
      } else {
        this.getVisualization().toggleFolding(clickedFeature);
      }
    }
  }
}

module.exports = MouseClickHandler;
