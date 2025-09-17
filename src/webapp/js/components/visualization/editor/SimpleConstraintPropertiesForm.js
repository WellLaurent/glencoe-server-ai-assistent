const glencoe = require('../../../../../lib/glencoe-lib');
const Common = glencoe.Common;
const Constraint = glencoe.Constraint;
const ConstraintType = glencoe.ConstraintType;
const ExcludesTerm = glencoe.ExcludesTerm;
const FeatureTerm = glencoe.FeatureTerm;
const HTML = glencoe.HTML;
const ImpliesTerm = glencoe.ImpliesTerm;

const PropertiesForm = require('../../overlays/PropertiesForm');
const Toast = require('../../../common/Toast');

class SimpleConstraintPropertiesForm extends PropertiesForm {
  constructor (viewportElement) {
    super('simpleConstraintProperties', viewportElement);
  }

  buildChildren () {
    super.buildChildren();

    this.typeFieldset = document.createElement('fieldset');

    const typeLabel = document.createElement('label');
    typeLabel.textContent = t('Type');
    this.typeFieldset.appendChild(typeLabel);

    const exclusionDiv = document.createElement('div');

    const exclusionRadioButton = document.createElement('input');
    exclusionRadioButton.type = 'radio';
    exclusionRadioButton.name = 'type';
    exclusionRadioButton.value = ConstraintType.EXCLUSION;
    exclusionDiv.appendChild(exclusionRadioButton);

    const exclusionLabel = document.createElement('label');
    exclusionLabel.textContent = t('MutualExclusion');
    exclusionDiv.appendChild(exclusionLabel);

    this.typeFieldset.appendChild(exclusionDiv);

    const implicationDiv = document.createElement('div');

    this.implicationRadioButton = document.createElement('input');
    this.implicationRadioButton.type = 'radio';
    this.implicationRadioButton.name = 'type';
    this.implicationRadioButton.value = ConstraintType.IMPLICATION;
    implicationDiv.appendChild(this.implicationRadioButton);

    const implicationLabel = document.createElement('label');
    implicationLabel.textContent = 'Requirement';
    implicationDiv.appendChild(implicationLabel);

    this.typeFieldset.appendChild(implicationDiv);

    this.typeFieldset.querySelectorAll("input[name='type']").forEach(radioButton => {
      radioButton.addEventListener('change', () => {
        this.rightFeatureLabel.textContent = this.implicationRadioButton.checked ? t('RequiredFeature') : t('Feature');
      });
    });

    this.element.appendChild(this.typeFieldset);

    const leftFeatureDiv = document.createElement('div');

    const leftFeatureLabel = document.createElement('label');
    leftFeatureLabel.textContent = t('Feature');
    leftFeatureDiv.appendChild(leftFeatureLabel);

    this.leftFeatureSelect = document.createElement('select');
    this.leftFeatureSelect.required = true;
    leftFeatureDiv.appendChild(this.leftFeatureSelect);

    this.element.appendChild(leftFeatureDiv);

    const rightFeatureDiv = document.createElement('div');

    this.rightFeatureLabel = document.createElement('label');
    rightFeatureDiv.appendChild(this.rightFeatureLabel);

    this.rightFeatureSelect = document.createElement('select');
    this.rightFeatureSelect.required = true;
    rightFeatureDiv.appendChild(this.rightFeatureSelect);

    this.element.appendChild(rightFeatureDiv);

    const buttonsDiv = document.createElement('div');
    buttonsDiv.classList.add('inline', 'buttons');

    const cancelButton = document.createElement('button');
    cancelButton.type = 'button';
    cancelButton.textContent = t('Cancel');
    cancelButton.addEventListener('click', this.hide.bind(this));
    buttonsDiv.appendChild(cancelButton);

    this.okButton = document.createElement('button');
    this.okButton.type = 'submit';
    this.okButton.classList.add(SimpleConstraintPropertiesForm.CSS_CLASS_CTA);
    this.okButton.textContent = t('Create');
    buttonsDiv.appendChild(this.okButton);

    this.element.appendChild(buttonsDiv);
  }

  show (featureModel, constraint = null, constraintType = null, leftFeature = null, rightFeature = null, x = null, y = null) {
    this.featureModel = featureModel;
    this.constraint = constraint;

    this.setTitle(constraint ? t('EditConstraint') : t('AddConstraint'));

    const type = constraint ? constraint.getType() : (constraintType || ConstraintType.EXCLUSION);
    this.typeFieldset.querySelector(`input[value=${type}]`).checked = true;

    this.rightFeatureLabel.textContent = this.implicationRadioButton.checked ? t('RequiredFeature') : t('Feature');

    HTML.removeChildNodes(this.leftFeatureSelect);
    HTML.removeChildNodes(this.rightFeatureSelect);

    for (const [featureId, feature] of featureModel.getFeatures()) {
      const distinctFeatureName = Common.truncateTextToLength(feature.getDistinctName(), Toast.MAXIMAL_IDENTIFIER_LENGTH, true);

      const leftFeatureOption = document.createElement('option');
      leftFeatureOption.value = featureId;
      leftFeatureOption.text = distinctFeatureName;
      this.leftFeatureSelect.appendChild(leftFeatureOption);

      const rightFeatureOption = document.createElement('option');
      rightFeatureOption.value = featureId;
      rightFeatureOption.text = distinctFeatureName;
      this.rightFeatureSelect.appendChild(rightFeatureOption);
    }

    this.okButton.textContent = constraint ? t('Update') : t('Create');

    super.show(x, y);

    if (constraint) {
      this.rightFeatureSelect.value = constraint.getTerm().getRightOperand().getId();
      this.leftFeatureSelect.value = constraint.getTerm().getLeftOperand().getId();
    } else {
      if (rightFeature && featureModel.containsFeature(rightFeature)) {
        this.rightFeatureSelect.value = rightFeature.getId();
      } else {
        this.rightFeatureSelect.selectedIndex = -1;
        this.rightFeatureSelect.focus();
      }

      if (leftFeature && featureModel.containsFeature(leftFeature)) {
        this.leftFeatureSelect.value = leftFeature.getId();
      } else {
        this.leftFeatureSelect.selectedIndex = -1;
        this.leftFeatureSelect.focus();
      }
    }
  }

  onSubmit (event) {
    super.onSubmit(event);

    try {
      const leftTerm = new FeatureTerm(this.featureModel.getFeature(this.leftFeatureSelect.value));
      const rightTerm = new FeatureTerm(this.featureModel.getFeature(this.rightFeatureSelect.value));

      const selectedType = this.typeFieldset.querySelector("input[name='type']:checked").value;
      const term = selectedType === ConstraintType.IMPLICATION ? new ImpliesTerm(leftTerm, rightTerm) : new ExcludesTerm(leftTerm, rightTerm);

      if (this.constraint) {
        this.featureModel.updateConstraint(this.constraint, term);
      } else {
        this.featureModel.addConstraint(new Constraint(Common.generateUniqueID(), term));
      }

      this.hide();
    } catch (error) {
      Toast.showError(error.message, this.getTitle());
    }
  }
}

module.exports = SimpleConstraintPropertiesForm;
