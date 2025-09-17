const HTML = require('../../../../lib/glencoe-lib').HTML;

const I18N = require('../../I18N');
const ModalPropertiesForm = require('../overlays/ModalPropertiesForm');
const Settings = require('../../common/Settings');
const SolverProxy = require('../../communication/SolverProxy');

class SettingsForm extends ModalPropertiesForm {
  constructor () {
    super('settingsForm');
  }

  buildChildren () {
    super.buildChildren();

    this.setTitle(t('Settings'));

    const generalSettingsFieldset = document.createElement('fieldset');

    const showDemoModelDiv = document.createElement('div');

    this.showDemoModelCheckBox = document.createElement('input');
    this.showDemoModelCheckBox.type = 'checkbox';
    showDemoModelDiv.appendChild(this.showDemoModelCheckBox);

    const showDemoModelLabel = document.createElement('label');
    showDemoModelLabel.textContent = t('ShowDemoModelOnStart');
    showDemoModelDiv.appendChild(showDemoModelLabel);

    generalSettingsFieldset.appendChild(showDemoModelDiv);

    const askForModelLockingDiv = document.createElement('div');

    this.askForModelLockingCheckBox = document.createElement('input');
    this.askForModelLockingCheckBox.type = 'checkbox';
    askForModelLockingDiv.appendChild(this.askForModelLockingCheckBox);

    const askForModelLockingLabel = document.createElement('label');
    askForModelLockingLabel.textContent = t('SettingsForm.askForModelLockingLabel');
    askForModelLockingDiv.appendChild(askForModelLockingLabel);

    generalSettingsFieldset.appendChild(askForModelLockingDiv);

    this.element.appendChild(generalSettingsFieldset);

    this.languagesFieldset = document.createElement('fieldset');

    const languageLabel = document.createElement('label');
    languageLabel.textContent = t('SettingsForm.languageLabel');
    this.languagesFieldset.appendChild(languageLabel);

    const localeSelect = document.createElement('select');
    localeSelect.title = t('SettingsForm.localeSelect.hint');
    this.languagesFieldset.appendChild(localeSelect);

    const supportedLocales = I18N.getSupportedLocales();
    for (const supportedLocale of supportedLocales) {
      const option = document.createElement('option');
      option.textContent = supportedLocale;
      option.value = supportedLocale;
      localeSelect.add(option);
    }

    this.element.appendChild(this.languagesFieldset);

    this.preferredSolverFieldset = document.createElement('fieldset');
    this.element.appendChild(this.preferredSolverFieldset);

    SolverProxy.once(SolverProxy.LIST_SUCCESS, list => {
      this.insertSolvers(list.solvers);
    }).fetchList();

    const buttonsDiv = document.createElement('div');
    buttonsDiv.classList.add('inline', 'buttons');

    const cancelButton = document.createElement('button');
    cancelButton.type = 'button';
    cancelButton.textContent = t('Cancel');
    cancelButton.addEventListener('click', this.hide.bind(this));
    buttonsDiv.appendChild(cancelButton);

    const okButton = document.createElement('button');
    okButton.type = 'submit';
    okButton.classList.add(SettingsForm.CSS_CLASS_CTA);
    okButton.textContent = t('Save');
    buttonsDiv.appendChild(okButton);

    this.element.appendChild(buttonsDiv);
  }

  insertSolvers (solvers) {
    HTML.removeChildNodes(this.preferredSolverFieldset);

    const preferredSolverLabel = document.createElement('label');
    preferredSolverLabel.textContent = t('SettingsForm.preferredSolverLabel');
    this.preferredSolverFieldset.appendChild(preferredSolverLabel);

    const preferredSolverSelect = document.createElement('select');
    preferredSolverSelect.title = t('SettingsForm.preferredSolverSelect.hint');
    this.preferredSolverFieldset.appendChild(preferredSolverSelect);

    for (const solverId in solvers) {
      const option = document.createElement('option');
      option.textContent = solvers[solverId].name;
      option.value = solverId;
      preferredSolverSelect.add(option);
    }

    this.selectPreferredSolver();
  }

  show () {
    super.show();

    this.showDemoModelCheckBox.checked = !Settings.isSet(Settings.SHOW_DEMO_MODEL) || Settings.get(Settings.SHOW_DEMO_MODEL);
    this.askForModelLockingCheckBox.checked = Settings.get(Settings.ASK_FOR_MODEL_LOCKING);

    this.languagesFieldset.querySelector(`select>option[value=${I18N.getLocale()}]`).selected = true;

    this.selectPreferredSolver();
  }

  selectPreferredSolver () {
    let preferredSolverOption = this.preferredSolverFieldset.querySelector(`select>option[value=${Settings.get(Settings.PREFERRED_SOLVER)}]`);
    if (!preferredSolverOption) { // select first solver in case the preferred one does not exist
      preferredSolverOption = this.preferredSolverFieldset.querySelector('select>option');
    }
    if (preferredSolverOption) {
      preferredSolverOption.selected = true;
    }
  }

  onSubmit (event) {
    super.onSubmit(event);

    this.save();
  }

  save () {
    Settings.set(Settings.SHOW_DEMO_MODEL, this.showDemoModelCheckBox.checked);
    Settings.set(Settings.ASK_FOR_MODEL_LOCKING, this.askForModelLockingCheckBox.checked);

    I18N.setLocale(this.languagesFieldset.querySelector('select>option:checked').value);

    const selectedSolverOption = this.preferredSolverFieldset.querySelector('select>option:checked');
    if (selectedSolverOption) {
      Settings.set(Settings.PREFERRED_SOLVER, selectedSolverOption.value);
    }

    this.hide();
  }
}

module.exports = SettingsForm;
