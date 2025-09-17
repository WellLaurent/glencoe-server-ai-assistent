const glencoe = require('../../../../../lib/glencoe-lib');

const IssueList = require('./IssueList');
const SideBarTab = require('../SideBarTab');

class IssuesTab extends SideBarTab {
  constructor () {
    super('Issues', 'warning', t('Issues'));

    this.detectors = [
      new glencoe.DeadFeatures(),
      new glencoe.FalseOptionalFeatures(),
      new glencoe.GenorMandatory(),
      new glencoe.GenorMax(),
      new glencoe.GenorMin(),
      new glencoe.GenorOr(),
      new glencoe.GenorXor(),
      new glencoe.Inconsistent(),
      new glencoe.MutualExclusiveCommonFeatures(),
      new glencoe.SimpleConstraintSamePath(),
      new glencoe.XorMandatory()
    ];

    this.model = null;

    this.buildChildren();
  }

  buildChildren () {
    super.buildChildren();

    this.appendIssueList();
  }

  appendIssueList () {
    this.issueList = new IssueList(this.model, this.detectors);
    this.element.appendChild(this.issueList.getElement());
  }

  setModel (value) {
    if (value && !(value instanceof glencoe.FeatureModel)) {
      throw new TypeError("Argument 'value' must be of type 'FeatureModel'");
    }

    this.model = value;

    this.update();
  }

  setFeature (value) {
    if (value && !(value instanceof glencoe.Feature)) {
      throw new TypeError("Argument 'value' must be of type 'Feature'");
    }

    this.issueList.highlight(value && (issue => issue.getFeature() === value));
  }
}

module.exports = IssuesTab;
