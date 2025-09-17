const glencoe = require('../../../../../lib/glencoe-lib');
const Configuration = glencoe.Configuration;
const ConfigurationMode = glencoe.ConfigurationMode;
const FeatureModel = glencoe.FeatureModel;

const ConfigurationList = require('./ConfigurationList');
const DemoModelLoader = require('../../../communication/DemoModelLoader');
const IconLabelButton = require('../../IconLabelButton');
const Settings = require('../../../common/Settings');
const SideBarTab = require('../SideBarTab');
const Toast = require('../../../common/Toast');

class ConfigurationTab extends SideBarTab {
  constructor () {
    super('Configurations', 'check_box', t('Configurations'));

    this.model = null;
    this.configurationList = new ConfigurationList(this.model); // do not recreate list to allow storing selection

    this.buildChildren();
  }

  buildChildren () {
    super.buildChildren();

    this.appendCreateAutomaticConfigurationButton();
    this.appendConfigurationList();
    this.appendRemoveAllButton();
  }

  appendCreateAutomaticConfigurationButton () {
    const button = new IconLabelButton('add', t('CreateAutomaticConfigurationButton.text'), t('CreateAutomaticConfigurationButton.hint')).on(IconLabelButton.CLICK, this.onClickCreateButton.bind(this, ConfigurationMode.AUTOMATIC));
    button.setDisabled(!this.model);
    this.element.appendChild(button.getElement());
  }

  onClickCreateButton (configurationMode) {
    const checkBoxId = 'doNotAskForLockCheckBox';

    if (this.model) {
      if (this.model.containsGENORGroup()) {
        Toast.show(t('ConfigurationsNotSupportedWithGENOR'), this.model.getName());
        return;
      }

      if (this.model.getConfigurations().length === 0) {
        if (DemoModelLoader.isDemoModel(this.model)) {
          if (!Settings.get(Settings.MODEL_LOCKING_DIALOG_SHOWN)) {
            Toast.showModalDialog(t('AskForModelLocking.description'), '', [
              [`<button class="cta">${t('Continue')}</button>`, (instance, toast) => {
                Settings.set(Settings.MODEL_LOCKING_DIALOG_SHOWN, true);

                Toast.hide(toast);

                this.createConfiguration(this.model.clone(), configurationMode);
              }]
            ]);
          } else {
            this.createConfiguration(this.model.clone(), configurationMode);
          }
        } else {
          if (Settings.get(Settings.ASK_FOR_MODEL_LOCKING)) {
            Toast.showModalDialog(`${t('AskForModelLocking.description')}<br><br>${t('AskForModelLocking.decision')}<br><br><div class="inline"><input type="checkbox" id="${checkBoxId}"><label>${t('DoNotAskAgain')}</label></div>`, '', [
              [`<button>${t('Lock')}</button>`, (instance, toast) => {
                Settings.set(Settings.ASK_FOR_MODEL_LOCKING, !document.getElementById(checkBoxId).checked);
                Settings.set(Settings.CLONE_ON_MODEL_LOCKING, false);

                Toast.hide(toast);

                this.createConfiguration(this.model, configurationMode);
              }],
              [`<button>${t('Clone')}</buttton>`, (instance, toast) => {
                Settings.set(Settings.ASK_FOR_MODEL_LOCKING, !document.getElementById(checkBoxId).checked);
                Settings.set(Settings.CLONE_ON_MODEL_LOCKING, true);

                Toast.hide(toast);

                this.createConfiguration(this.model.clone(), configurationMode);
              }],
              [`<button>${t('Cancel')}</button>`, (instance, toast) => {
                Toast.hide(toast);
              }]
            ], { escape: false });
          } else {
            this.createConfiguration(Settings.get(Settings.CLONE_ON_MODEL_LOCKING) ? this.model.clone() : this.model, configurationMode);
          }
        }
      } else {
        this.createConfiguration(this.model, configurationMode);
      }
    }
  }

  createConfiguration (featureModel, configurationMode) {
    featureModel.createConfiguration(configurationMode);
  }

  appendConfigurationList () {
    this.configurationList.setModel(this.model);
    this.element.appendChild(this.configurationList.getElement());
  }

  appendRemoveAllButton () {
    const removeAllButtons = new IconLabelButton('delete', t('RemoveAll'), t('RemoveAllConfigurationsButton.hint')).on(IconLabelButton.CLICK, () => {
      if (this.model) {
        Toast.showModalDialog(t('RemoveAllConfigurationConfirmation'), '', [
          [`<button class="cta">${t('Yes')}</button>`, (instance, toast) => {
            Toast.hide(toast);

            this.model.removeAllConfigurations();
            this.configurationList.resetSelection();
          }],
          [`<button>${t('No')}</button>`, (instance, toast) => {
            Toast.hide(toast);
          }]
        ], { error: true });
      }
    });

    removeAllButtons.setDisabled(!(this.model && this.model.getConfigurations().length > 0));
    this.element.appendChild(removeAllButtons.getElement());
  }

  setModel (value) {
    if (value && !(value instanceof FeatureModel)) {
      throw new TypeError("Argument 'value' must be of type 'FeatureModel'");
    }

    this.model = value;

    this.update();
  }

  setConfiguration (value) {
    if (value && !(value instanceof Configuration)) {
      throw new TypeError("Argument 'value' must be of type 'Configuration'");
    }
    if (value.getModel() !== this.model) {
      throw new Error("Argument 'value' must be a configuration of the current feature model");
    }
    this.configurationList.select(value);
  }
}

module.exports = ConfigurationTab;
