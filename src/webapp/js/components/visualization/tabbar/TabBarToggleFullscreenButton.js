const IconButton = require('../../IconButton');

const ICON_FULLSCREEN = 'fullscreen';
const ICON_EXIT_FULLSCREEN = 'fullscreen_exit';

class TabBarToggleFullscreenButton extends IconButton {
  constructor () {
    super(ICON_FULLSCREEN, t('ToggleFullscreen'));

    const onFullscreenChange = () => { this.setIconId(this.getIconId() === ICON_FULLSCREEN ? ICON_EXIT_FULLSCREEN : ICON_FULLSCREEN); };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    document.addEventListener('mozfullscreenchange', onFullscreenChange);
    document.addEventListener('msfullscreenchange', onFullscreenChange);
  }
}

module.exports = TabBarToggleFullscreenButton;
