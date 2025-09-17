const glencoe = require('../../../../../lib/glencoe-lib');
const Analysis = glencoe.Analysis;
const FeatureModel = glencoe.FeatureModel;

const ComboBox = require('../../ComboBox');

class ProofComboBox extends ComboBox {
  constructor (featureModel) {
    super(t('ProofComboBox.selectHint'), '', {
      sorted: true
    });

    this.element.classList.add('proofComboBox');

    if (featureModel && !(featureModel instanceof FeatureModel)) {
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }

    const items = [];

    if (featureModel) {
      const deadFeatures = featureModel.getDeadFeatures();
      if (deadFeatures && deadFeatures.length > 0) {
        deadFeatures.forEach(deadFeature => {
          items.push({
            model: featureModel,
            analysisId: Analysis.DEADFEATURES,
            input: deadFeature
          });
        });
      }

      const conjectures = featureModel.getConjectures();
      if (conjectures && conjectures.length > 0) {
        conjectures.forEach(conjecture => {
          items.push({
            model: featureModel,
            analysisId: Analysis.CONJECTURES,
            input: conjecture
          });
        });
      }
    }

    this.setItems(items, -1);
  }

  getSelectOptionText (item) {
    let text = `${t(`Analysis.${item.analysisId}`)}: `;

    if (item.analysisId === Analysis.DEADFEATURES) {
      text += item.input.getDistinctName();
    } else if (item.analysisId === Analysis.CONJECTURES) {
      text += item.input.toString();
    }

    return text;
  }
}

module.exports = ProofComboBox;
