const glencoe = require('../../../../../lib/glencoe-lib');

const ComboBox = require('../../ComboBox');
const Detector = require('../../../common/Detector');

let DEFAULT_VIEW;
let DEFAULT_MOBILE_VIEW;

const VIEWS = [
  DEFAULT_VIEW = new glencoe.TreeView(),
  new glencoe.CircleView(),
  DEFAULT_MOBILE_VIEW = new glencoe.IcicleView(),
  new glencoe.TableView()
];

class ViewComboBox extends ComboBox {
  constructor () {
    super(t('ViewComboBox.selectHint'));

    this.element.classList.add('viewComboBox');

    this.setItems(VIEWS, VIEWS.indexOf(Detector.isMobileDevice() ? DEFAULT_MOBILE_VIEW : DEFAULT_VIEW));
  }

  getSelectOptionText (item) {
    return t(`View.${item.getName()}`);
  }
}

module.exports = ViewComboBox;
