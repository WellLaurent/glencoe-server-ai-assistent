const AccountProxy = require('../../../communication/AccountProxy');
const ModalPropertiesForm = require('../../overlays/ModalPropertiesForm');
const Toast = require('../../../common/Toast');

class ResetMailForm extends ModalPropertiesForm {
  constructor () {
    super('resetMailForm');
  }

  buildChildren () {
    super.buildChildren();

    this.setTitle(t('ResetPassword'));

    let text = document.createElement('p');
    text.textContent = t('ResetMailSent');
    this.element.appendChild(text);

    text = document.createElement('p');
    text.textContent = t('ResetLinkText');
    this.element.appendChild(text);

    const resendLink = document.createElement('a');
    resendLink.textContent = t('ReSendMail');
    resendLink.addEventListener('click', async () => {
      try {
        await AccountProxy.local.requestResetPassword(this.email);
        Toast.show(t('ReSentMail'), this.getTitle());
      } catch (error) {
        Toast.showError(error.message, this.getTitle());
      }
    });
    this.element.appendChild(resendLink);

    const buttonsDiv = document.createElement('div');
    buttonsDiv.classList.add('inline', 'buttons');

    const okButton = document.createElement('button');
    okButton.type = 'submit';
    okButton.classList.add(ModalPropertiesForm.CSS_CLASS_CTA);
    okButton.textContent = t('Continue');
    buttonsDiv.appendChild(okButton);

    this.element.appendChild(buttonsDiv);
  }

  show (email) {
    super.show();

    this.email = email.trim().toLowerCase();
  }

  onSubmit (event) {
    super.onSubmit(event);

    this.hide();
  }
}

module.exports = ResetMailForm;
