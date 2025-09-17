const HTML = require('../../../../lib/glencoe-lib').HTML;

const Component = require('../Component');

class Header extends Component {
  constructor () {
    super(null, 'body > header');

    this.buildChildren();
  }

  buildChildren () {
    super.buildChildren();

    this.appendLogo();
    this.appendSeparator();
    this.appendGroupsContainer();
  }

  appendLogo () {
    const link = document.createElement('a');
    link.href = 'https://glencoe.hochschule-trier.de';
    link.target = '_blank';

    const logo = document.createElement('img');
    logo.classList.add('logo');
    logo.src = 'glencoe-logo-white.svg';
    logo.title = `Glencoe · ${t('description.short')}`;
    link.appendChild(logo);

    this.element.appendChild(link);
  }

  appendSeparator () {
    const separator = document.createElement('div');
    separator.classList.add('flex-fill');
    this.element.appendChild(separator);
  }

  appendGroupsContainer () {
    this.groups = document.createElement('div');
    this.groups.classList.add('groups');
    this.element.appendChild(this.groups);
  }

  createGroup (label = '') {
    const group = document.createElement('div');
    group.classList.add('group');

    if (label) {
      group.appendChild(HTML.createH1(label));
    }

    return group;
  }

  addGroup (group) {
    this.groups.appendChild(group);
  }
}

module.exports = Header;
