const hammer = require('hammerjs');

const Detector = require('../../common/Detector');
const Menu = require('./Menu');

class ContextMenu extends Menu {
  constructor (id, context) {
    super(id, context);

    if (Detector.isMobileDevice()) {
      const gestures = new hammer.Manager(context);

      gestures.add(new hammer.Press({
        pointers: 1,
        time: 400
      }));

      gestures.on('press', this.buildOnGesture.bind(this));
    } else {
      context.addEventListener('contextmenu', this.buildOnMouse.bind(this));
    }
  }

  buildOnGesture (event) {
    event.preventDefault();

    const x = event.center.x;
    const y = event.center.y;

    if (this.onShowContextMenu(x, y, event)) {
      this.show(x, y);
    }
  }

  buildOnMouse (event) {
    event.preventDefault();

    const x = event.pageX;
    const y = event.pageY;

    if (this.onShowContextMenu(x, y, event)) {
      this.show(x, y);
    }
  }

  onShowContextMenu (x, y, event) { // eslint-disable-line no-unused-vars
    return super.onShow(x, y);
  }
}

module.exports = ContextMenu;
