const HTML = require('../../../../lib/glencoe-lib').HTML;

const Component = require('../Component');

class SideBarTab extends Component {
  constructor (id, iconId, title, showTitle = true) {
    super();

    this.id = id;
    this.iconId = iconId;
    this.title = title;
    this.showTitle = showTitle;
  }

  buildChildren () {
    super.buildChildren();

    if (this.showTitle) {
      this.appendTitle(this.title);
    }
  }

  appendTitle (title) {
    this.element.appendChild(HTML.createH1(title));
  }

  getId () {
    return this.id.toUpperCase();
  }

  getIconId () {
    return this.iconId;
  }

  getTitle () {
    return this.title;
  }
}

module.exports = SideBarTab;
