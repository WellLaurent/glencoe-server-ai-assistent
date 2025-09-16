const Detector = require('../../common/Detector');
const IconButton = require('../IconButton');
const ModalPropertiesForm = require('../overlays/ModalPropertiesForm');

class HelpForm extends ModalPropertiesForm {
  constructor () {
    super('helpForm');
  }

  buildChildren () {
    super.buildChildren();

    if (!Detector.isMobileDevice()) {
      this.appendTabBar();
    }

    this.content = document.createElement('div');
    this.content.classList.add('content');
    this.element.appendChild(this.content);

    if (Detector.isMobileDevice()) {
      this.showMobileDeviceTab();
    } else {
      this.showMouseInputTab();
    }

    const buttonsDiv = document.createElement('div');
    buttonsDiv.classList.add('inline', 'buttons');

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.classList.add(HelpForm.CSS_CLASS_CTA);
    closeButton.textContent = t('Close');
    closeButton.addEventListener('click', this.hide.bind(this));
    buttonsDiv.appendChild(closeButton);

    this.element.appendChild(buttonsDiv);
  }

  appendTabBar () {
    const tabBar = document.createElement('div');
    tabBar.classList.add('tabBar');

    tabBar.appendChild(new IconButton('mouse', t('MouseInput')).on(IconButton.CLICK, this.showMouseInputTab.bind(this)).getElement());
    tabBar.appendChild(new IconButton('keyboard', t('KeyboardInput')).on(IconButton.CLICK, this.showKeyboardInputTab.bind(this)).getElement());

    this.element.appendChild(tabBar);
  }

  showMobileDeviceTab () {
    this.showTab(`<h1>${t('Tabs')}</h1><dl><dt>${t('Tap')}</dt><dd>${t('SelectTab')}</dd><dt>${t('SecondTap')}</dt><dd>${t('ResetViewPosition')}</dd><dt>${t('Press')}</dt><dd>${t('CloneFeatureModel')}</dd><dt>${t('SwipeRight')}</dt><dd>${t('CloseTab')}</dd></dl>` +
      `<h1>${t('View')}</h1><dl><dt>${t('Tap')}</dt><dd>${t('ShowConstraints')}</dd><dt>${t('DoubleTap')}</dt><dd>${t('ToggleFolding')}</dd><dt>${t('Press')}</dt><dd>${t('ShowEditor')}</dd><dt>${t('Drag')}</dt><dd>${t('MoveView')}</dd><dt>${t('Pinch')}</dt><dd>${t('ZoomInOut')}</dd></dl><h2>${t('WhileConfiguring')}</h2><dl><dt>${t('DoubleTap')}</dt><dd>${t('ToggleFeatureSelection')}</dd><dt>${t('Press')}</dt><dd>${t('ToggleFeatureDeselection')}</dd></dl>` +
      `<h1>${t('ConjecturesFeaturesConstraintsList')} </h1><dl><dt>${t('Press')}</dt><dd>${t('EditItem')}</dd><dt>${t('SwipeRight')}</dt><dd>${t('RemoveItem')}</dd></dl>` +
      `<h1>${t('FeaturesIssuesList')}</h1><dl><dt>${t('Tap')}</dt><dd>${t('CenterFeature')}</dd></dl>` +
      `<h1>${t('ConfigurationList')}</h1><dl><dt>${t('Tap')}</dt><dd>${t('OpenConfiguration')}</dd><dt>${t('SecondTap')}</dt><dd>${t('CloseConfiguration')}</dd><dt>${t('Press')}</dt><dd>${t('CloneConfiguration')}</dd><dt>${t('SwipeRight')}</dt><dd>${t('RemoveConfiguration')}</dd></dl>`);
  }

  showMouseInputTab () {
    this.showTab(`<h1>${t('ModelList')}</h1><dl><dt>${t('Click')}</dt><dd>${t('OpenFeatureModel')}</dd><dt>${t('DoubleClick')}</dt><dd>${t('RenameFeatureModel')}</dd></dl>` +
      `<h1>${t('Tabs')}</h1><dl><dt>${t('Click')}</dt><dd>${t('SelectTab')}</dd><dt>${t('SecondClick')}</dt><dd>${t('ResetViewPosition')}</dd><dt>${t('RightClick')}</dt><dd>${t('CloneFeatureModel')}</dd></dl>` +
      `<h1>${t('View')}</h1><dl><dt>${t('Click')}</dt><dd>${t('ToggleFolding')}</dd><dt>${t('RightClick')}</dt><dd>${t('ShowEditor')}</dd><dt>${t('Drag')}</dt><dd>${t('MoveView')}</dd><dt>${t('MouseWheel')}</dt><dd>${t('ZoomInOut')}</dd><dt>${t('Alt')} + ${t('MouseWheel')}</dt><dd>${t('UnFoldLevels')}</dd></dl><h2>${t('WhileConfiguring')}</h2><dl><dt>${t('Click')}</dt><dd>${t('ToggleFeatureSelection')}</dd><dt>${t('RightClick')}</dt><dd>${t('ToggleFeatureDeselection')}</dd><dt>${t('Alt')} + ${t('Click')}</dt><dd>${t('ToggleFolding')}</dd></dl>` +
      `<h1>${t('ConjecturesFeaturesConstraintsList')}</h1><dl><dt>${t('DoubleClick')}</dt><dd>${t('EditItem')}</dd></dl>` +
      `<h1>${t('ConfigurationList')}</h1><dl><dt>${t('Click')}</dt><dd>${t('OpenConfiguration')}</dd><dt>${t('SecondClick')}</dt><dd>${t('CloseConfiguration')}</dd><dt>${t('DoubleClick')}</dt><dd>${t('RenameConfiguration')}</dd></dl>`, 0);
  }

  showKeyboardInputTab () {
    this.showTab(`<h1>${t('Shortcuts')}</h1><dl><dt><kbd>Alt + N</kbd></dt><dd>${t('CreateNewModel')}</dd><dt><kbd>Alt + C</kbd></dt><dd>${t('CloneFeatureModel')}</dd><dt><kbd>Alt + O</kbd></dt><dd>${t('BrowseButton.hint')}</dd><dt><kbd>Alt + S</kbd></dt><dd>${t('ExportTab.exportModelButton_format', { format: 'GFM' })}</dd><dt><kbd>Alt + W</kbd></dt><dd>${t('CloseTab')}</dd><dt><kbd>Alt + ⭠</kbd></dt><dd>${t('ShowPreviousTab')}</dd><dt><kbd>Alt + ⭢</kbd></dt><dd>${t('ShowNextTab')}</dd><dt><kbd>Alt + ⭡</kbd></dt><dd>${t('MaximizeTab')}</dd><dt><kbd>F10</kbd></dt><dd>${t('FitToWindow')}</dd><dt><kbd>F11</kbd></dt><dd>${t('ToggleFullscreen')}</dd><dt><kbd>Alt + V</kbd></dt><dd>${t('ChangeView')}</dd><dt><kbd>Alt + F</kbd></dt><dd>${t('Search')}</dd><dt><kbd>F8</kbd></dt><dd>${t('AnalysisComboBox.buttonHint')}</dd><dt><kbd>Shift + F8</kbd></dt><dd>${t('ExecuteAllAnalyses')}</dd><dt><kbd>F1</kbd></dt><dd>${t('Help')}</dd><dt><kbd>Alt + I</kbd></dt><dd>${t('Information')}</dd><dt><kbd>Alt + A</kbd></dt><dd>${t('Settings')}</dd></dl>`, 1);
  }

  showTab (content, tabIndex = null) {
    const CSS_CLASS_SELECTED = 'selected';

    this.content.innerHTML = content;

    const tabIcons = this.element.querySelectorAll('.tabBar>.iconButton');
    tabIcons.forEach(tabIcon => { tabIcon.classList.remove(CSS_CLASS_SELECTED); });
    if (Number.isInteger(tabIndex) && tabIndex >= 0 && tabIndex < tabIcons.length) {
      tabIcons[tabIndex].classList.add(CSS_CLASS_SELECTED);
    }
  }
}

module.exports = HelpForm;
