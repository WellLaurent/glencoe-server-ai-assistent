const Event = require('../../../../../lib/glencoe-lib').Event;

const ComboBox = require('../../ComboBox');
const SolverProxy = require('../../../communication/SolverProxy');

class AnalysisComboBox extends ComboBox {
  constructor () {
    super(t('AnalysisComboBox.selectHint'), t('AnalysisComboBox.buttonHint'));

    this.element.classList.add('analysisComboBox');

    this.disable();
    this.solverIsReachable = false;

    SolverProxy.once(SolverProxy.LIST_ERROR, () => {
      this.disable();
    }).once(SolverProxy.LIST_SUCCESS, list => {
      this.solverIsReachable = true;
      this.setItems(Array.from(new Set([AnalysisComboBox.RUN_ALL].concat(list.analyses))));
    }).fetchList();

    this.pendingAnalyses = 0;

    SolverProxy.on(SolverProxy.ANALYSIS_REQUEST, this.onRequestAnalysis.bind(this));
    SolverProxy.on(SolverProxy.ANALYSIS_SUCCESS, this.onCompleteAnalysis.bind(this));
    SolverProxy.on(SolverProxy.ANALYSIS_ERROR, this.onCompleteAnalysis.bind(this));

    Event.on('featuremodel.selected', featureModel => {
      this.currentFeatureModel = featureModel;

      if (this.solverIsReachable) {
        this.updateEnabled();
      }
    });
  }

  onRequestAnalysis () {
    this.pendingAnalyses++;
    this.updateEnabled();
  }

  onCompleteAnalysis () {
    this.pendingAnalyses--;
    this.updateEnabled();
  }

  updateEnabled () {
    if (this.pendingAnalyses === 0) {
      if (this.currentFeatureModel) {
        this.enable();
      } else {
        this.disable();
      }
    } else {
      this.disable(t('PleaseWait'));
    }
  }

  getSelectOptionText (item) {
    return t(`Analysis.${item}`);
  }
}

AnalysisComboBox.RUN_ALL = 'RUN_ALL';

module.exports = AnalysisComboBox;
