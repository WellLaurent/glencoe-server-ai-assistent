const glencoe = require('../../../../../lib/glencoe-lib');
const Common = glencoe.Common;
const Event = glencoe.Event;
const Feature = glencoe.Feature;
const FeatureModel = glencoe.FeatureModel;

const PropertiesForm = require('../../overlays/PropertiesForm');
const Toast = require('../../../common/Toast');

class FeatureModelPropertiesForm extends PropertiesForm {
  constructor (viewportElement) {
    super('modelProperties', viewportElement);
  }

  buildChildren () {
    super.buildChildren();

    this.setTitle(t('CreateNewModel'));

    const modelNameDiv = document.createElement('div');

    const modelNameLabel = document.createElement('label');
    modelNameLabel.textContent = t('Name');
    modelNameDiv.appendChild(modelNameLabel);

    this.modelNameInput = document.createElement('input');
    this.modelNameInput.type = 'text';
    this.modelNameInput.placeholder = t('InsertName');
    this.modelNameInput.required = true;
    modelNameDiv.appendChild(this.modelNameInput);

    this.element.appendChild(modelNameDiv);

    const buttonsDiv = document.createElement('div');
    buttonsDiv.classList.add('inline', 'buttons');

    const cancelButton = document.createElement('button');
    cancelButton.type = 'button';
    cancelButton.textContent = t('Cancel');
    cancelButton.addEventListener('click', this.hide.bind(this));
    buttonsDiv.appendChild(cancelButton);

    const okButton = document.createElement('button');
    okButton.type = 'submit';
    okButton.classList.add(FeatureModelPropertiesForm.CSS_CLASS_CTA);
    okButton.textContent = t('Create');
    buttonsDiv.appendChild(okButton);

    this.element.appendChild(buttonsDiv);
  }

  show (x = null, y = null) {
    super.show(x, y);

    this.modelNameInput.value = '';
    this.modelNameInput.focus();
  }

  onSubmit (event) {
    super.onSubmit(event);

    this.createModel();
  }

  createModel () {
    try {
      const rootFeature = new Feature(Common.generateUniqueID(), this.modelNameInput.value, false);
      const featureModel = new FeatureModel(Common.generateUniqueID(), this.modelNameInput.value, rootFeature);

      Event.emit('featuremodel.created', featureModel);

      this.hide();
    } catch (error) {
      Toast.showError(error.message, t('CreateNewModel'));

      this.modelNameInput.focus();
      this.modelNameInput.select();
    }
  }
}

module.exports = FeatureModelPropertiesForm;
