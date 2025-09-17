const Event = require('../../../../../lib/glencoe-lib').Event;

const IconLabelButton = require('../../IconLabelButton');

class BrowseButton extends IconLabelButton {
  constructor () {
    super('file_upload', t('BrowseButton.text'), t('BrowseButton.hint'), true, true, 'browseButton');

    Event.on('browse', () => { this.fileInput.click(); });
  }

  buildChildren () {
    super.buildChildren();

    this.appendFileInput();
  }

  appendFileInput () {
    this.fileInput = document.createElement('input');
    this.fileInput.type = 'file';
    this.fileInput.setAttribute('multiple', '');
    this.fileInput.addEventListener('click', () => {
      this.fileInput.value = null; // ensure change event is fired if the same file is selected again
    });
    this.fileInput.addEventListener('change', event => {
      Event.emit('files.loaded', Array.from(event.target.files));
    });
    this.getElement().appendChild(this.fileInput);
  }

  setDisabled (value) {
    super.setDisabled(value);

    this.fileInput.disabled = value;
  }
}

module.exports = BrowseButton;
