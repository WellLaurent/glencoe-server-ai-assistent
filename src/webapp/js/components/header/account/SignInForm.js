const AccountProxy = require('../../../communication/AccountProxy');
const CreateAccountForm = require('./CreateAccountForm');
const ForgotPasswordForm = require('./ForgotPasswordForm');
const ModalPropertiesForm = require('../../overlays/ModalPropertiesForm');
const Toast = require('../../../common/Toast');

class SignInForm extends ModalPropertiesForm {
  constructor () {
    super('signInForm');
  }

  buildChildren () {
    super.buildChildren();

    this.setTitle(t('SignInWithEMail'));

    const emailDiv = document.createElement('div');

    const emailLabel = document.createElement('label');
    emailLabel.textContent = t('EMailAddress');
    emailDiv.appendChild(emailLabel);

    this.emailInput = document.createElement('input');
    this.emailInput.type = 'email';
    this.emailInput.placeholder = t('InsertEMailAddress');
    this.emailInput.required = true;
    emailDiv.appendChild(this.emailInput);

    this.element.appendChild(emailDiv);

    const passwordDiv = document.createElement('div');

    const passwordLabel = document.createElement('label');
    passwordLabel.textContent = t('Password');
    passwordDiv.appendChild(passwordLabel);

    this.passwordInput = document.createElement('input');
    this.passwordInput.type = 'password';
    this.passwordInput.placeholder = t('InsertPassword');
    this.passwordInput.required = true;
    passwordDiv.appendChild(this.passwordInput);

    this.element.appendChild(passwordDiv);

    const createAccountLink = document.createElement('a');
    createAccountLink.textContent = t('CreateAccount');
    createAccountLink.addEventListener('click', () => {
      this.hide();
      CreateAccountForm.show();
    });
    this.element.appendChild(createAccountLink);

    const forgotPasswordLink = document.createElement('a');
    forgotPasswordLink.textContent = t('ForgotPassword');
    forgotPasswordLink.addEventListener('click', () => {
      this.hide();
      ForgotPasswordForm.show();
    });
    this.element.appendChild(forgotPasswordLink);

    const buttonsDiv = document.createElement('div');
    buttonsDiv.classList.add('inline', 'buttons');

    this.cancelButton = document.createElement('button');
    this.cancelButton.type = 'button';
    this.cancelButton.textContent = t('Cancel');
    this.cancelButton.addEventListener('click', this.hide.bind(this));
    buttonsDiv.appendChild(this.cancelButton);

    this.okButton = document.createElement('button');
    this.okButton.type = 'submit';
    this.okButton.classList.add(ModalPropertiesForm.CSS_CLASS_CTA);
    this.okButton.textContent = t('SignIn');
    buttonsDiv.appendChild(this.okButton);

    this.element.appendChild(buttonsDiv);
  }

  show () {
    super.show();

    this.emailInput.value = '';
    this.passwordInput.value = '';

    this.emailInput.disabled = false;
    this.passwordInput.disabled = false;
    this.cancelButton.disabled = false;
    this.okButton.disabled = false;

    this.emailInput.focus();
  }

  async onSubmit (event) {
    super.onSubmit(event);

    this.emailInput.disabled = true;
    this.passwordInput.disabled = true;
    this.cancelButton.disabled = true;
    this.okButton.disabled = true;

    const email = this.emailInput.value.trim().toLowerCase();
    const password = this.passwordInput.value;

    try {
      await AccountProxy.local.signIn(email, password);
      AccountProxy.reload();
    } catch (error) {
      Toast.showError(error.message, this.getTitle());

      this.emailInput.disabled = false;
      this.passwordInput.disabled = false;
      this.cancelButton.disabled = false;
      this.okButton.disabled = false;
    }
  }
}

module.exports = SignInForm;
