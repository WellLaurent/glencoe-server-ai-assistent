const glencoe = require('../../../../../lib/glencoe-lib');
const ChatMode = require('./ChatMode');
const ChatPromptBuilder = require('../ChatPromptBuilder');
const FetchUtils = require('../../../communication/FetchUtils');
const I18N = require('../../../I18N');
const Settings = require('../../../common/Settings');
const t = require('../ChatI18N');

const Analysis = glencoe.Analysis;
const Event = glencoe.Event;
const FormulaField = glencoe.FormulaField;
const SolverError = glencoe.SolverError;

const ROUTE_EXECUTE_ANALYSIS = '/solver/analysis';
const ROUTE_GET_PROOF = '/solver/proof';

class DeadFeatureMode extends ChatMode {
  constructor (config) {
    super(config);

    this.modelHistories = new Map();
    this.initialSuccessByModel = new Map();
    this.currentModelId = null;

    Event.on('featuremodel.selected', featureModel => {
      this.onFeatureModelSelected(featureModel);
    });
  }

  onFeatureModelSelected (featureModel) {
    if (!featureModel) {
      this.currentModelId = null;
      this.notifyHistoryChanged();
      return;
    }

    const modelId = featureModel.getId();

    if (!this.modelHistories.has(this.getModelHistoryKey(modelId))) {
      this.modelHistories.set(this.getModelHistoryKey(modelId), []);
    }

    this.currentModelId = modelId;
    this.notifyHistoryChanged();
  }

  async sendMessage (message, context = {}) {
    return super.sendMessage(await this.createPrompt(message, context), context);
  }

  async streamMessage (message, onChunk, context = {}) {
    return super.streamMessage(await this.createPrompt(message, context), onChunk, context);
  }

  async createPrompt (message = '', context = {}) {
    if (message.trim().length > 0) {
      return this.createFollowUpPrompt(message);
    }

    const model = this.getCurrentModel();
    if (!model) {
      throw new Error(t('No_FODA_model_is_open'));
    }

    const deadFeatureData = await this.getDeadFeatureData(model);
    const template = await this.loadPromptTemplate('dead_features.md');
    const language = ChatPromptBuilder.normalizeLanguage(I18N.getLocale());

    context.deadFeatureData = deadFeatureData;

    return ChatPromptBuilder.replacePlaceholders(template, {
      GFM_CONTEXT: await ChatPromptBuilder.buildDataPart('gfm', this.getCurrentGFM(), language),
      DIMACS_CONTEXT: await ChatPromptBuilder.buildDataPart('dimacs', await this.getCurrentDIMACS(), language),
      DEAD_FEATURES_CONTEXT: await ChatPromptBuilder.buildDataPart('deadFeatures', {
        DEAD_FEATURES_RESULT: JSON.stringify(deadFeatureData.result, null, 2),
        DEAD_FEATURE_PROOFS: JSON.stringify(deadFeatureData.proofs, null, 2)
      }, language)
    });
  }

  async onAssistantResponse (content, context = {}) {
    this.setInitialSuccess(Boolean(context.success));
    this.notifyHistoryChanged();
  }

  async onAssistantError () {
    // A failed follow-up question must not invalidate a successful initial analysis.
    if (!this.hasInitialSuccess()) {
      this.setInitialSuccess(false);
    }
    this.notifyHistoryChanged();
  }

  async createFollowUpPrompt (question) {
    const language = ChatPromptBuilder.normalizeLanguage(I18N.getLocale());
    const template = await this.loadPromptTemplate('dead_features_followup.md');

    return ChatPromptBuilder.replacePlaceholders(template, {
      QUESTION: question,
      GFM_CONTEXT: await ChatPromptBuilder.buildDataPart('gfm', this.getCurrentGFM(), language),
      DIMACS_CONTEXT: await ChatPromptBuilder.buildDataPart('dimacs', await this.getCurrentDIMACS(), language)
    });
  }

  async getDeadFeatureData (model) {
    const result = await this.executeDeadFeatureAnalysis(model);
    model.setDeadFeatures(result.result);

    const deadFeatures = result.result.map(featureId => model.getFeature(featureId)).filter(feature => feature);
    const proofs = await Promise.all(deadFeatures.map(feature => this.getDeadFeatureProof(model, feature)));

    return {
      result: deadFeatures.map(feature => this.getFeatureDescription(feature)),
      proofs
    };
  }

  async executeDeadFeatureAnalysis (model) {
    const formulae = {
      [FormulaField.VARIABLES]: model.getFormula(FormulaField.VARIABLES),
      [FormulaField.SPASS]: model.getFormula(FormulaField.SPASS)
    };

    return this.postSolverRequest(ROUTE_EXECUTE_ANALYSIS, {
      solverId: Settings.get(Settings.PREFERRED_SOLVER),
      analysisId: Analysis.DEADFEATURES,
      modelId: model.getId(),
      formulae
    });
  }

  async getDeadFeatureProof (model, feature) {
    const result = await this.postSolverRequest(ROUTE_GET_PROOF, {
      modelId: model.getId(),
      analysisId: Analysis.DEADFEATURES,
      conjecture: `not(${feature.getIndex().toString()})`,
      formulae: {
        [FormulaField.SPASS]: model.getFormula(FormulaField.SPASS)
      }
    });

    return {
      feature: this.getFeatureDescription(feature),
      proof: result.result
    };
  }

  getFeatureDescription (feature) {
    return {
      id: feature.getId(),
      name: feature.getName(),
      index: feature.getIndex()
    };
  }

  async postSolverRequest (url, body) {
    const response = await fetch(url, FetchUtils.getConfig('POST', JSON.stringify(body)));
    const result = await response.clone().json();
    if (!response.ok) {
      throw new SolverError(result.message || response.statusText, result.modelId);
    }

    return result;
  }

  async loadPromptTemplate (file) {
    const language = ChatPromptBuilder.normalizeLanguage(I18N.getLocale());

    try {
      return await ChatPromptBuilder.loadTemplate(file, language);
    } catch (error) {
      if (language !== 'de') {
        return ChatPromptBuilder.loadTemplate(file, 'de');
      }

      throw error;
    }
  }

  isInputDisabled () {
    return !this.hasInitialSuccess();
  }

  allowsEmptyMessage () {
    return !this.hasInitialSuccess();
  }

  getEmptyMessage () {
    return t('Start_dead_feature_explanation');
  }

  getPlaceholder () {
    return this.hasInitialSuccess() ? t('DefaultChatMode.placeholder') : super.getPlaceholder();
  }

  getPromptTemplateFile () {
    return 'dead_features.md';
  }

  getHistory () {
    return this.getCurrentModelHistory();
  }

  getRecentChatHistory () {
    // Before the initial analysis succeeded, previous error messages must not
    // become follow-up context for the next retry.
    return this.hasInitialSuccess() ? super.getRecentChatHistory() : [];
  }

  getCurrentModelHistory () {
    const currentModelId = this.getCurrentModelId();
    if (!currentModelId) {
      return super.getHistory();
    }

    const historyKey = this.getModelHistoryKey(currentModelId);
    if (!this.modelHistories.has(historyKey)) {
      this.modelHistories.set(historyKey, []);
    }

    return this.modelHistories.get(historyKey);
  }

  getCurrentModelId () {
    if (this.currentModelId) {
      return this.currentModelId;
    }

    const model = this.getCurrentModel();
    return model ? model.getId() : null;
  }

  getModelHistoryKey (modelId) {
    return `${modelId}:${this.getAIModelHistoryKey()}`;
  }

  getCurrentStateKey () {
    return this.getModelHistoryKey(this.getCurrentModelId() || 'default');
  }

  hasInitialSuccess () {
    return this.initialSuccessByModel.get(this.getCurrentStateKey()) === true;
  }

  setInitialSuccess (value) {
    this.initialSuccessByModel.set(this.getCurrentStateKey(), value);
  }
}

module.exports = DeadFeatureMode;
