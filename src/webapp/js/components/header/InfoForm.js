const ModalPropertiesForm = require('../overlays/ModalPropertiesForm');

class InfoForm extends ModalPropertiesForm {
  constructor () {
    super('infoForm');
  }

  buildChildren () {
    super.buildChildren();

    this.element.innerHTML += `<a class="logo" href="https://glencoe.hochschule-trier.de" target="_blank"><img src="glencoe-logo-white.svg" title="Glencoe · ${t('description.short')}" /></a>`;
    this.element.innerHTML += `<p><a href="./md/CHANGELOG" target="_blank">${t('CHANGELOG')}</a><a href="./md/LICENSE" target="_blank">${t('LICENSE')}</a><a href="./md/LEGAL" target="_blank">${t('LEGAL')}</a><a href="Glencoe-Tutorial.pdf" target="_blank">${t('DownloadTutorial')}</a></p>`;
    this.element.innerHTML += `<h1>${t('Publisher')}</h1><p>${t('TrierUAS')}<br>${t('DepartmentOfCS')}<a href="https://www.hochschule-trier.de/informatik" target="_blank">www.hochschule-trier.de/informatik</a></p>`;
    this.element.innerHTML += `<h1>${t('ProjectSupervisor')}</h1><p>Prof. Dr. Georg Rock<a href="https://www.hochschule-trier.de/informatik/georg-rock" target="_blank">https://www.hochschule-trier.de/informatik/georg-rock</a></p>`;
    this.element.innerHTML += `<h1>${t('LeadEngineer')}</h1><p>Christian Bettinger, M.Sc.<a href="https://www.hochschule-trier.de/informatik/christian-bettinger" target="_blank">https://www.hochschule-trier.de/informatik/christian-bettinger</a></p>`;
    this.element.innerHTML += `<h1>${t('MajorContributors')}</h1><p>Anna Schmitt, M.Sc.</p>`;

    const buttonsDiv = document.createElement('div');
    buttonsDiv.classList.add('inline', 'buttons');

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.classList.add(InfoForm.CSS_CLASS_CTA);
    closeButton.textContent = t('Close');
    closeButton.addEventListener('click', this.hide.bind(this));
    buttonsDiv.appendChild(closeButton);

    this.element.appendChild(buttonsDiv);
  }
}

module.exports = InfoForm;
