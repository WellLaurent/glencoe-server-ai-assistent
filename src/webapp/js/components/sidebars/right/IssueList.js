const hammer = require('hammerjs');

const glencoe = require('../../../../../lib/glencoe-lib');
const Event = glencoe.Event;
const IssueLevel = glencoe.IssueLevel;

const Detector = require('../../../common/Detector');
const IconButton = require('../../IconButton');
const SideBarList = require('../SideBarList');

class IssueList extends SideBarList {
  constructor (featureModel, detectors) {
    super({
      indicators: true
    });

    this.element.classList.add(SideBarList.MULTILINE);

    this.featureModel = featureModel;

    this.setItems(detectors.reduce((issues, detector) => {
      detector.setModel(featureModel);
      return issues.concat(detector.getIssues());
    }, []));
  }

  createListItem (issue) {
    const listItem = super.createListItem(issue);

    if (Detector.isMobileDevice()) {
      this.enableCenterFeatureByGesture(listItem, issue);
    } else {
      this.enableCenterFeatureByMouse(listItem, issue);
    }

    return listItem;
  }

  enableCenterFeatureByGesture (listItem, issue) {
    const gestures = new hammer.Manager(listItem);
    gestures.add(new hammer.Tap());
    gestures.on('tap', () => {
      Event.emit('feature.center', issue.getFeature());
    });
  }

  enableCenterFeatureByMouse (listItem, issue) {
    listItem.appendChild(new IconButton('center_focus_strong', 'Move to feature', false, false, true).on(IconButton.CLICK, () => {
      Event.emit('feature.center', issue.getFeature());
    }).getElement());
  }

  getIndicatorClass (issue) {
    return issue.getLevel() === IssueLevel.WARNING ? SideBarList.INDICATOR_WARNING : SideBarList.INDICATOR_ERROR;
  }

  getListItemLabel (issue) {
    return issue.getDescription();
  }

  getListItemHint (issue) {
    return `${super.getListItemHint(issue)} [${issue.getDetector().getId()}]`;
  }

  onHover (issue) {
    super.onHover(issue);

    Event.emit('features.selected', issue ? [issue.getFeature()] : null);
  }
}

module.exports = IssueList;
