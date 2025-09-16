const AccountMenu = require('./AccountMenu');
const AccountProxy = require('../../../communication/AccountProxy');
const IconLabelButton = require('../../IconLabelButton');
const SettingsForm = require('../SettingsForm');

class AccountButton extends IconLabelButton {
  constructor () {
    super('settings', '', t('Settings'), false);

    this.on(IconLabelButton.CLICK, () => {
      SettingsForm.show();
    });

    this.menuEnabled = false;

    AccountProxy.once(AccountProxy.ENABLED, () => {
      this.update();
    }).once(AccountProxy.SIGN_IN, () => {
      this.update();
    }).enable();
  }

  update () {
    if (AccountProxy.isEnabled()) {
      if (!this.menuEnabled) {
        this.menuEnabled = true;

        this.setIconId('account_circle');
        this.setHint(t('Account'));

        this.removeAllListeners(IconLabelButton.CLICK);
        this.on(IconLabelButton.CLICK, () => {
          const accountButtonBox = this.getElement().getBoundingClientRect();
          AccountMenu.show(accountButtonBox.left, accountButtonBox.bottom);
        });
      }

      this.setText(AccountProxy.isSignedIn() ? AccountProxy.getUserName() : t('SignIn'));
    }
  }
}

module.exports = AccountButton;
