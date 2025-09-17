const glencoe = require('../../../../../lib/glencoe-lib');
const Constraint = glencoe.Constraint;
const Event = glencoe.Event;
const FeatureModel = glencoe.FeatureModel;
const ProofStepType = glencoe.ProofStepType;
const SPASS = glencoe.SPASS;

const IconButton = require('../../IconButton');
const SideBarList = require('../SideBarList');

const PROOF_STEP_TYPE_ICON = {
  [ProofStepType.COMPLETION_DESELECTED]: 'radio_button_unchecked',
  [ProofStepType.COMPLETION_SELECTED]: 'radio_button_checked',
  [ProofStepType.CONTRADICTION]: 'flash_on',
  [ProofStepType.INPUT]: 'trending_flat',
  [ProofStepType.RESOLUTION]: 'merge_type'
};

class ProofList extends SideBarList {
  constructor (featureModel) {
    super({
      sorted: false
    });

    this.element.classList.add('proofList');

    if (featureModel && !(featureModel instanceof FeatureModel)) {
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }

    this.model = featureModel;
  }

  setItems (items) {
    super.setItems(this.processProofSteps(items));
  }

  processProofSteps (proofSteps) {
    proofSteps = JSON.parse(JSON.stringify(proofSteps));

    if (this.model) {
      proofSteps.filter(proofStep => proofStep.type === ProofStepType.COMPLETION_SELECTED || proofStep.type === ProofStepType.COMPLETION_DESELECTED).forEach(proofStep => {
        proofStep.features = proofSteps.filter(proofStep => proofStep.type === ProofStepType.COMPLETION_SELECTED).map(proofStep => this.model.getFeatureByIndex(proofStep.id));
      });
      proofSteps.filter(proofStep => proofStep.term).forEach(proofStep => {
        proofStep.features = SPASS.getFeatures(this.model, proofStep.term);
        proofStep.term = SPASS.replaceIndices(this.model, proofStep.term, true);
      });
    }

    return proofSteps;
  }

  createListItem (proofStep) {
    const listItem = super.createListItem(proofStep);

    listItem.insertBefore(new IconButton(PROOF_STEP_TYPE_ICON[proofStep.type], t(`ProofStepType.${proofStep.type}`), false, false, false, proofStep.type).getElement(), listItem.firstElementChild);

    return listItem;
  }

  getListItemLabel (proofStep) {
    if (proofStep.type === ProofStepType.COMPLETION_SELECTED || proofStep.type === ProofStepType.COMPLETION_DESELECTED) {
      return this.model.getFeatureByIndex(proofStep.id).getDistinctName();
    } else if (proofStep.type === ProofStepType.CONTRADICTION) {
      return t('ProofStepType.CONTRADICTION');
    } else if (proofStep.term) {
      // colorize arrows
      return proofStep.term.replace(Constraint.EXCLUDES_SIGN, `<span class="excludes">${Constraint.EXCLUDES_SIGN}</span>`).replace(Constraint.IMPLIES_SIGN, `<span class="implies">${Constraint.IMPLIES_SIGN}</span>`);
    } else {
      return super.getListItemLabel(proofStep);
    }
  }

  getListItemHint (proofStep) {
    if (proofStep.type === ProofStepType.COMPLETION_SELECTED || proofStep.type === ProofStepType.COMPLETION_DESELECTED) {
      return this.getListItemLabel(proofStep);
    } else if (proofStep.term) {
      return proofStep.term;
    } else {
      return '';
    }
  }

  onHover (proofStep) {
    super.onHover(proofStep);

    this.highlightInvolvedProofSteps(proofStep);
    this.highlightInvolvedFeatures(proofStep);
  }

  highlightInvolvedProofSteps (proofStep) {
    this.highlight(proofStep && proofStep.steps && (otherProofStep => proofStep.steps.includes(otherProofStep.id)));
  }

  highlightInvolvedFeatures (proofStep) {
    Event.emit('features.selected', proofStep && proofStep.features);
  }
}

module.exports = ProofList;
