const AccountProxy = require('../../../communication/AccountProxy');
const AuthenticationProvider = require('../../../../../lib/communication/AuthenticationProvider');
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
      new MenuItem(this, t('SignOff'), 'exit_to_app', () => {
        AccountProxy.signOff();
      });

      new MenuItem(this, t('DeleteAccountData'), 'delete_forever', () => {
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
      new MenuItem(this, t('SignInWithEMail'), 'alternate_email', () => {
        SignInForm.show();
      });

      if (AccountProxy.getAuthenticationProviders().includes(AuthenticationProvider.GOOGLE)) {
        new MenuItem(this, t('SignInWithGoogle'), 'signin-google.svg', () => {
          AccountProxy.google.signIn();
        }, 'google');
      }
    }

    new MenuItem(this, t('Settings'), 'settings', () => {
      SettingsForm.show();
    });

    return super.onShow(x, y);
  }
}

module.exports = AccountMenu;
