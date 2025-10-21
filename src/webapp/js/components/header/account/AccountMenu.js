const AccountProxy = require('../../../communication/AccountProxy');
const Menu = require('../../overlays/Menu');
const MenuItem = require('../../overlays/MenuItem');
const SettingsForm = require('../SettingsForm');
const SignInForm = require('./SignInForm');
const Toast = require('../../../common/Toast');

class AccountMenu extends Menu {
  constructor () {
    super('accountMenu');
  }

  onShow (x, y) {
    this.removeItems();

    if (AccountProxy.isSignedIn()) {
      MenuItem.create(this, t('SignOff'), 'exit_to_app', () => {
        AccountProxy.signOff();
      });

      MenuItem.create(this, t('DeleteAccountData'), 'delete_forever', () => {
        Toast.showModalDialog(t('ConfirmDeletion.text'), t('ConfirmDeletion.title'), [
          [`<button>${t('Yes')}</button>`, function (instance, toast) {
            Toast.hide(toast);

            AccountProxy.deleteAccount();
          }],
          [`<button>${t('No')}</button>`, function (instance, toast) {
            Toast.hide(toast);
          }]
        ], { error: true });
      });
    } else {
      MenuItem.create(this, t('SignInWithEMail'), 'alternate_email', () => {
        SignInForm.show();
      });
    }

    MenuItem.create(this, t('Settings'), 'settings', () => {
      SettingsForm.show();
    });

    return super.onShow(x, y);
  }
}

module.exports = AccountMenu;
