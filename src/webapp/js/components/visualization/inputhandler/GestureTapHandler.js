const hammer = require('hammerjs');

const glencoe = require('../../../../../lib/glencoe-lib');
const FeatureDecision = glencoe.FeatureDecision;
const Point = glencoe.Point;

const InputHandler = require('./InputHandler');

class GestureTapHandler extends InputHandler {
  constructor (visualization) {
    super(visualization);

    this.resetLastTouchPosition();

    this.gestures = new hammer.Manager(this.getVisualizationElement());

    this.gestures.add(new hammer.Pan({
      pointers: 1,
      direction: hammer.DIRECTION_ALL
    }));

    this.gestures.add(new hammer.Tap({
      pointers: 1,
      taps: 2
    }));

    this.gestures.add(new hammer.Press({
      pointers: 1,
      time: 400
    }));

    this.gestures.on('panstart', this.onPanStart.bind(this));
    this.gestures.on('panmove', this.onPanMove.bind(this));
    this.gestures.on('panend', this.onPanEnd.bind(this));

    this.gestures.on('tap', this.onDoubleTap.bind(this));
    this.gestures.on('press', this.onPress.bind(this));
  }

  resetLastTouchPosition () {
    if (!this.lastTouchPosition) {
      this.lastTouchPosition = new Point();
    }
    this.lastTouchPosition.setX(-1);
    this.lastTouchPosition.setY(-1);
  }

  onPanStart (event) {
    if (event) {
      this.lastTouchPosition.setX(event.center.x);
      this.lastTouchPosition.setY(event.center.y);

      this.getVisualization().startDrag(event.center.x, event.center.y);
    }
  }

  onPanMove (event) {
    this.getVisualization().doDrag(this.lastTouchPosition.getX() + event.deltaX, this.lastTouchPosition.getY() + event.deltaY);
  }

  onPanEnd () {
    this.resetLastTouchPosition();

    this.getVisualization().endDrag();
  }

  onDoubleTap (event) {
    const tappedFeature = this.getPointedFeature(event);
    if (tappedFeature) {
      if (this.isConfiguring()) {
        this.getVisualization().editConfiguration(tappedFeature, FeatureDecision.USER_SELECTED);
      } else {
        this.getVisualization().toggleFolding(tappedFeature);
      }
    }
  }

  onPress (event) {
    const tappedFeature = this.getPointedFeature(event);
    if (tappedFeature && this.isConfiguring()) {
      this.getVisualization().editConfiguration(tappedFeature, FeatureDecision.USER_DESELECTED);
    }
  }
}

module.exports = GestureTapHandler;
