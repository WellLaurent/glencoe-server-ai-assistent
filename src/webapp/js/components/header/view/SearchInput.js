const Event = require('../../../../../lib/glencoe-lib').Event;

const Component = require('../../Component');
const Constants = require('../../Constants');

class SearchInput extends Component {
  constructor () {
    super();

    this.buildChildren();
  }

  buildChildren () {
    super.buildChildren();

    this.input = document.createElement('input');
    this.input.type = 'search';
    this.input.placeholder = t('Search');

    this.input.addEventListener('click', this.focus.bind(this));

    this.input.addEventListener('keyup', event => {
      if (event.keyCode === Constants.KEY_CODE_ENTER) {
        this.emit(SearchInput.SEARCH, this.input.value);
      }
    });

    Event.on('featuremodel.selected', featureModel => {
      this.input.disabled = !featureModel;
    });

    this.element.appendChild(this.input);
  }

  focus () {
    this.input.focus();
    this.input.setSelectionRange(0, this.input.value.length);
  }
}

SearchInput.SEARCH = 'GLENCOE_SEARCHINPUT_SEARCH';

module.exports = SearchInput;
