const glencoe = require('../../../../../lib/glencoe-lib');
const Common = glencoe.Common;
const Feature = glencoe.Feature;
const FeatureType = glencoe.FeatureType;
const HTML = glencoe.HTML;

const PropertiesForm = require('../../overlays/PropertiesForm');
const Toast = require('../../../common/Toast');

const MAXIMAL_MIN_MAX = 65536;

class FeaturePropertiesForm extends PropertiesForm {
  constructor (viewportElement) {
    super('featureProperties', viewportElement);
  }

  buildChildren () {
    super.buildChildren();

    const nameDiv = document.createElement('div');

    const nameLabel = document.createElement('label');
    nameLabel.textContent = t('Name');
    nameDiv.appendChild(nameLabel);

    this.nameInput = document.createElement('input');
    this.nameInput.type = 'text';
    this.nameInput.placeholder = t('InsertName');
    this.nameInput.required = true;
    nameDiv.appendChild(this.nameInput);

    this.element.appendChild(nameDiv);

    this.optionalDiv = document.createElement('div');
    this.optionalDiv.classList.add('inline');

    const optionalLabel = document.createElement('label');
    optionalLabel.textContent = t('Optional');
    this.optionalDiv.appendChild(optionalLabel);

    this.optionalCheckBox = document.createElement('input');
    this.optionalCheckBox.type = 'checkbox';
    this.optionalDiv.appendChild(this.optionalCheckBox);

    this.element.appendChild(this.optionalDiv);

    this.typeFieldset = document.createElement('fieldset');

    const typeLabel = document.createElement('label');
    typeLabel.textContent = t('Type');
    this.typeFieldset.appendChild(typeLabel);

    const featureDiv = document.createElement('div');

    const featureRadioButton = document.createElement('input');
    featureRadioButton.type = 'radio';
    featureRadioButton.name = 'type';
    featureRadioButton.value = FeatureType.FEATURE;
    featureDiv.appendChild(featureRadioButton);

    const featureLabel = document.createElement('label');
    featureLabel.textContent = t('Feature');
    featureDiv.appendChild(featureLabel);

    this.typeFieldset.appendChild(featureDiv);

    const xorDiv = document.createElement('div');

    const xorGroupRadioButton = document.createElement('input');
    xorGroupRadioButton.type = 'radio';
    xorGroupRadioButton.name = 'type';
    xorGroupRadioButton.value = FeatureType.XOR;
    xorDiv.appendChild(xorGroupRadioButton);

    const xorLabel = document.createElement('label');
    xorLabel.textContent = t('Alternative');
    xorDiv.appendChild(xorLabel);

    this.typeFieldset.appendChild(xorDiv);

    const orDiv = document.createElement('div');

    const orGroupRadioButton = document.createElement('input');
    orGroupRadioButton.type = 'radio';
    orGroupRadioButton.name = 'type';
    orGroupRadioButton.value = FeatureType.OR;
    orDiv.appendChild(orGroupRadioButton);

    const orLabel = document.createElement('label');
    orLabel.textContent = t('Selection');
    orDiv.appendChild(orLabel);

    this.typeFieldset.appendChild(orDiv);

    const genorDiv = document.createElement('div');

    const genorGroupRadioButton = document.createElement('input');
    genorGroupRadioButton.type = 'radio';
    genorGroupRadioButton.name = 'type';
    genorGroupRadioButton.value = FeatureType.GENOR;
    genorDiv.appendChild(genorGroupRadioButton);

    const genorLabel = document.createElement('label');
    genorLabel.textContent = t('SelectionOf');
    genorDiv.appendChild(genorLabel);

    this.minInput = document.createElement('input');
    this.minInput.type = 'number';
    this.minInput.min = 1;
    this.minInput.max = MAXIMAL_MIN_MAX;
    this.minInput.required = true;
    genorDiv.appendChild(this.minInput);

    const maxLabel = document.createElement('label');
    maxLabel.textContent = t('upTo');
    genorDiv.appendChild(maxLabel);

    this.maxInput = document.createElement('input');
    this.maxInput.type = 'number';
    this.maxInput.min = 1;
    this.maxInput.max = MAXIMAL_MIN_MAX;
    this.maxInput.required = true;
    genorDiv.appendChild(this.maxInput);

    this.typeFieldset.appendChild(genorDiv);

    this.typeFieldset.querySelectorAll("input[name='type']").forEach(radioButton => {
      radioButton.addEventListener('change', () => {
        this.minInput.disabled = this.maxInput.disabled = !genorGroupRadioButton.checked;
      });
    });

    this.element.appendChild(this.typeFieldset);

    const noteDiv = document.createElement('div');

    const noteLabel = document.createElement('label');
    noteLabel.textContent = t('Note');
    noteDiv.appendChild(noteLabel);

    this.noteInput = document.createElement('textarea');
    this.noteInput.required = false;
    noteDiv.appendChild(this.noteInput);

    this.element.appendChild(noteDiv);

    const buttonsDiv = document.createElement('div');
    buttonsDiv.classList.add('inline', 'buttons');

    const cancelButton = document.createElement('button');
    cancelButton.type = 'button';
    cancelButton.textContent = t('Cancel');
    cancelButton.addEventListener('click', this.hide.bind(this));
    buttonsDiv.appendChild(cancelButton);

    this.okButton = document.createElement('button');
    this.okButton.type = 'submit';
    this.okButton.classList.add(FeaturePropertiesForm.CSS_CLASS_CTA);
    buttonsDiv.appendChild(this.okButton);

    this.element.appendChild(buttonsDiv);
  }

  show (feature, addChildFeature = true, x = null, y = null) {
    this.feature = feature;
    this.addChildFeature = addChildFeature;

    this.setTitle(addChildFeature ? t('AddChildFeature') : t('EditFeature'));

    this.nameInput.value = addChildFeature ? '' : feature.getName();

    this.optionalCheckBox.checked = addChildFeature ? true : feature.isOptional();

    const isRootFeature = feature.getModel().getRoot() === feature;
    if (isRootFeature && !addChildFeature) {
      HTML.hide(this.optionalDiv);
    } else {
      HTML.show(this.optionalDiv);
    }

    if (addChildFeature) {
      this.typeFieldset.querySelector(`input[value=${FeatureType.FEATURE}]`).checked = true;
      this.minInput.disabled = this.maxInput.disabled = true;
      this.minInput.value = this.maxInput.value = 1;
    } else {
      this.typeFieldset.querySelector(`input[value=${feature.getType()}]`).checked = true;
      this.minInput.disabled = this.maxInput.disabled = feature.getType() !== FeatureType.GENOR;

      if (feature.getType() === FeatureType.GENOR) {
        this.minInput.value = feature.getMinimal() || 1;
        this.maxInput.value = feature.getMaximal() || 1;
      } else {
        this.minInput.value = 1;
        this.maxInput.value = feature.getChildCount() || 1;
      }
    }

    this.noteInput.value = addChildFeature ? '' : feature.getNote();

    this.okButton.textContent = addChildFeature ? t('Create') : t('Update');

    super.show(x, y);

    this.nameInput.focus();
    this.nameInput.setSelectionRange(0, this.nameInput.value.length);
  }

  onSubmit (event) {
    super.onSubmit(event);

    if (this.addChildFeature) {
      this.addFeature(this.feature);
    } else {
      this.updateFeature(this.feature);
    }
  }

  addFeature (parentFeature) {
    try {
      const childFeature = new Feature(Common.generateUniqueID(), 'DEFAULT'); // default name will be overridden in updateFeature
      const success = this.updateFeature(childFeature);
      if (success) {
        parentFeature.addChild(childFeature);
      }
    } catch (error) {
      this.onError(error);
    }
  }

  updateFeature (feature) {
    const name = this.nameInput.value;
    const isOptional = this.optionalCheckBox.checked;
    const type = this.typeFieldset.querySelector("input[name='type']:checked").value;
    const mininmal = Number.parseInt(this.minInput.value);
    const maximal = Number.parseInt(this.maxInput.value);
    const note = this.noteInput.value;

    const error = this.testUpdate(name, isOptional, type, mininmal, maximal, note);
    if (error) {
      this.onError(error);
    } else {
      const featureModel = feature.getModel();
      if (featureModel) {
        featureModel.mute(true);
      }

      feature.setName(name);
      feature.setIsOptional(isOptional);
      feature.setType(type);
      if (type === FeatureType.GENOR) {
        feature.setCardinalities(mininmal, maximal);
      }
      feature.setNote(note);

      if (featureModel) {
        featureModel.unmute();
      }

      this.hide();
    }

    return error === null;
  }

  testUpdate (name, isOptional, type, mininmal, maximal, note) {
    let result = null;

    const dummyFeature = new Feature(Common.generateUniqueID(), 'DUMMY');

    try {
      dummyFeature.setName(name);
      dummyFeature.setIsOptional(isOptional);
      dummyFeature.setType(type);
      if (type === FeatureType.GENOR) {
        dummyFeature.setCardinalities(mininmal, maximal);
      }
      dummyFeature.setNote(note);
    } catch (error) {
      result = error;
    }

    return result;
  }

  onError (error) {
    Toast.showError(error.message, this.getTitle());

    this.nameInput.focus();
    this.nameInput.select();
  }
}

module.exports = FeaturePropertiesForm;
