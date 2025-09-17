const Event = require('../../../../../lib/glencoe-lib').Event;

const IconButton = require('../../IconButton');

class TabBarBrowseButton extends IconButton {
  constructor () {
    super('file_upload', t('ImportFile'), false, true, false, 'browseButton');

    this.fileInput = document.createElement('input');
    this.fileInput.type = 'file';
    this.element.appendChild(this.fileInput);

    this.fileInput.addEventListener('click', () => {
      this.fileInput.value = null; // ensure change event is fired if the same file is selected again
    });

    this.fileInput.addEventListener('change', event => {
      if (event.target.files.length > 0) {
        Event.emit('files.loaded', event.target.files, true);
      }
    });
  }
}

module.exports = TabBarBrowseButton;
