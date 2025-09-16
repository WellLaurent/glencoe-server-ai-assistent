const AccountProxy = require('../../../communication/AccountProxy');
const ActivationMailForm = require('./ActivationMailForm');
const ModalPropertiesForm = require('../../overlays/ModalPropertiesForm');
const PasswordValidator = require('./PasswordValidator');
const Toast = require('../../../common/Toast');

class CreateAccountForm extends ModalPropertiesForm {
  constructor () {
    super('createAccountForm');
  }

  buildChildren () {
    super.buildChildren();

    this.setTitle(t('CreateAccount'));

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

    const confirmPasswordDiv = document.createElement('div');

    const confirmPasswordLabel = document.createElement('label');
    confirmPasswordLabel.textContent = t('ConfirmPassword');
    confirmPasswordDiv.appendChild(confirmPasswordLabel);

    this.confirmPasswordInput = document.createElement('input');
    this.confirmPasswordInput.type = 'password';
    this.confirmPasswordInput.placeholder = t('InsertPasswordAgain');
    this.confirmPasswordInput.required = true;
    confirmPasswordDiv.appendChild(this.confirmPasswordInput);

    this.element.appendChild(confirmPasswordDiv);

    const privacyPolicyDiv = document.createElement('div');
    privacyPolicyDiv.classList.add('inline');

    this.privacyPolicyCheckbox = document.createElement('input');
    this.privacyPolicyCheckbox.type = 'checkbox';
    this.privacyPolicyCheckbox.required = true;
    privacyPolicyDiv.appendChild(this.privacyPolicyCheckbox);

    const privacyPolicyLabel = document.createElement('label');
    privacyPolicyLabel.innerHTML = t('PrivacyPolicyLabel');
    privacyPolicyDiv.appendChild(privacyPolicyLabel);

    this.element.appendChild(privacyPolicyDiv);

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
    this.okButton.textContent = t('Create');
    buttonsDiv.appendChild(this.okButton);

    this.element.appendChild(buttonsDiv);
  }

  show () {
    super.show();

    this.emailInput.value = '';
    this.passwordInput.value = '';
    this.confirmPasswordInput.value = '';
    this.privacyPolicyCheckbox.checked = false;

    this.emailInput.disabled = false;
    this.passwordInput.disabled = false;
    this.confirmPasswordInput.disabled = false;
    this.privacyPolicyCheckbox.disabled = false;
    this.cancelButton.disabled = false;
    this.okButton.disabled = false;

    this.emailInput.focus();
  }

  async onSubmit (event) {
    super.onSubmit(event);

    if (this.passwordInput.value !== this.confirmPasswordInput.value) {
      Toast.showError(t('PasswordsDoNotMatch'), this.getTitle());

      this.confirmPasswordInput.select();
      this.confirmPasswordInput.focus();
      return;
    }

    try {
      PasswordValidator.validate(this.passwordInput.value);
    } catch (error) {
      Toast.showError(error.message, this.getTitle());

      this.passwordInput.select();
      this.passwordInput.focus();
      return;
    }

    this.emailInput.disabled = true;
    this.passwordInput.disabled = true;
    this.confirmPasswordInput.disabled = true;
    this.privacyPolicyCheckbox.disabled = true;
    this.cancelButton.disabled = true;
    this.okButton.disabled = true;

    const email = this.emailInput.value.trim().toLowerCase();
    try {
      await AccountProxy.local.createAccount(email, this.passwordInput.value);
      this.hide();
      ActivationMailForm.show(email);
    } catch (error) {
      Toast.showError(error.message, this.getTitle());

      this.emailInput.disabled = false;
      this.passwordInput.disabled = false;
      this.confirmPasswordInput.disabled = false;
      this.privacyPolicyCheckbox.disabled = false;
      this.cancelButton.disabled = false;
      this.okButton.disabled = false;
    }
  }
}

module.exports = CreateAccountForm;
