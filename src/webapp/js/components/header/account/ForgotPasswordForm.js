const AccountProxy = require('../../../communication/AccountProxy');
const ModalPropertiesForm = require('../../overlays/ModalPropertiesForm');
const ResetMailForm = require('./ResetMailForm');
const Toast = require('../../../common/Toast');

class ForgotPasswordForm extends ModalPropertiesForm {
  constructor () {
    super('forgotPasswordForm');
  }

  buildChildren () {
    super.buildChildren();

    this.setTitle(t('ForgotPassword'));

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
    this.okButton.textContent = t('Continue');
    buttonsDiv.appendChild(this.okButton);

    this.element.appendChild(buttonsDiv);
  }

  show () {
    super.show();

    this.emailInput.value = '';

    this.emailInput.disabled = false;
    this.cancelButton.disabled = false;
    this.okButton.disabled = false;

    this.emailInput.focus();
  }

  async onSubmit (event) {
    super.onSubmit(event);

    this.emailInput.disabled = true;
    this.cancelButton.disabled = true;
    this.okButton.disabled = true;

    const email = this.emailInput.value.trim().toLowerCase();

    try {
      await AccountProxy.local.requestResetPassword(email);
      this.hide();
      ResetMailForm.show(email);
    } catch (error) {
      Toast.showError(error.message, this.getTitle());

      this.emailInput.disabled = false;
      this.cancelButton.disabled = false;
      this.okButton.disabled = false;
    }
  }
}

module.exports = ForgotPasswordForm;
