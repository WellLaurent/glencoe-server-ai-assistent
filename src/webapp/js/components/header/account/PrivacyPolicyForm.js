const AccountProxy = require('../../../communication/AccountProxy');
const ModalPropertiesForm = require('../../overlays/ModalPropertiesForm');

class PrivacyPolicyForm extends ModalPropertiesForm {
  constructor () {
    super('privacyPolicyForm');
  }

  buildChildren () {
    super.buildChildren();

    this.setTitle(t('PrivacyPolicy'));

    const text = document.createElement('p');
    text.textContent = t('PleaseConfirmPrivacyPolicy');
    this.element.appendChild(text);

    const iframe = document.createElement('iframe');
    iframe.src = './md/LEGAL';
    iframe.innerHTML = `<a href="./md/LEGAL" target="_blank">${t('PrivacyPolicy')}</a>`;
    this.element.appendChild(iframe);

    const buttonsDiv = document.createElement('div');
    buttonsDiv.classList.add('inline', 'buttons');

    const declineButton = document.createElement('button');
    declineButton.type = 'button';
    declineButton.textContent = t('Decline');
    declineButton.addEventListener('click', this.onDecline.bind(this));
    buttonsDiv.appendChild(declineButton);

    const acceptButton = document.createElement('button');
    acceptButton.type = 'submit';
    acceptButton.classList.add(ModalPropertiesForm.CSS_CLASS_CTA);
    acceptButton.textContent = t('Accept');
    buttonsDiv.appendChild(acceptButton);

    this.element.appendChild(buttonsDiv);
  }

  onDecline () {
    AccountProxy.deleteAccount();

    this.hide();
  }

  onSubmit (event) {
    super.onSubmit(event);

    this.hide();
  }
}

module.exports = PrivacyPolicyForm;
