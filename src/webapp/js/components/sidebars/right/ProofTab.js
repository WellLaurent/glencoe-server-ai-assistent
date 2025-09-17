const FeatureModel = require('../../../../../lib/glencoe-lib').FeatureModel;

const ProofComboBox = require('./ProofComboBox');
const ProofList = require('./ProofList');
const SideBarTab = require('../SideBarTab');
const SolverProxy = require('../../../communication/SolverProxy');

class ProofTab extends SideBarTab {
  constructor () {
    super('Proofs', 'playlist_add_check', t('Proofs'));

    this.model = null;

    this.buildChildren();

    SolverProxy.removeAllListeners(SolverProxy.PROOF_SUCCESS);
    SolverProxy.on(SolverProxy.PROOF_SUCCESS, this.onProofSuccess.bind(this));
  }

  buildChildren () {
    super.buildChildren();

    this.appendProofComboBox();
    this.appendProofList();
  }

  appendProofComboBox () {
    this.element.appendChild(new ProofComboBox(this.model).on(ProofComboBox.CHANGED, item => {
      SolverProxy.getProof(item.model, item.analysisId, item.input);
    }).getElement());
  }

  appendProofList () {
    this.proofList = new ProofList(this.model);
    this.element.appendChild(this.proofList.getElement());
  }

  setModel (value) {
    if (value && !(value instanceof FeatureModel)) {
      throw new TypeError("Argument 'value' must be of type 'FeatureModel'");
    }

    this.model = value;

    this.update();
  }

  onProofSuccess (data) {
    if (!(this.model && this.model.getId() === data.modelId)) {
      return;
    }

    this.proofList.setItems(data.result);
  }
}

module.exports = ProofTab;
