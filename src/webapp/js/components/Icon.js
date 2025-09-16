const Component = require('./Component');

class Icon extends Component {
  constructor (id = '', ...classList) {
    super('span');

    this.element.classList.add('icon', ...classList);

    this.setId(id);
  }

  getId () {
    return this.element.textContent;
  }

  setId (id) {
    this.element.textContent = id;
  }
}

module.exports = Icon;
