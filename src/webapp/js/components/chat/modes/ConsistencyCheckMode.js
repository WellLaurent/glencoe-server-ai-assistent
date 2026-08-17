const ChatMode = require('./ChatMode');
const ChatPromptBuilder = require('../ChatPromptBuilder');
const FetchUtils = require('../../../communication/FetchUtils');
const I18N = require('../../../I18N');
const Settings = require('../../../common/Settings');
const t = require('../ChatI18N');
const glencoe = require('../../../../../lib/glencoe-lib');
const Analysis = glencoe.Analysis;
const Event = glencoe.Event;
const FormulaField = glencoe.FormulaField;
const SolverError = glencoe.SolverError;

const ROUTE_EXECUTE_ANALYSIS = '/solver/analysis';

class ConsistencyCheckMode extends ChatMode {
  constructor (config) {
    super(config);

    this.modelHistories = new Map();
    this.initialSuccessByModel = new Map();
    this.started = false;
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
    return super.sendMessage(await this.createPrompt(message), context);
  }

  async streamMessage (message, onChunk, context = {}) {
    return super.streamMessage(await this.createPrompt(message), onChunk, context);
  }

  async createPrompt (message = '') {
    if (message.trim().length > 0) {
      return this.createFollowUpPrompt(message);
    }

    const language = ChatPromptBuilder.normalizeLanguage(I18N.getLocale());
    const template = await this.loadPromptTemplate('consistency_check.md');
    const model = this.getCurrentModel();
    if (!model) {
      throw new Error(t('No_FODA_model_is_open'));
    }

    const consistencyData = await this.getConsistencyData(model);

    return ChatPromptBuilder.replacePlaceholders(template, {
      GFM_CONTEXT: await ChatPromptBuilder.buildDataPart('gfm', this.getCurrentGFM(), language),
      DIMACS_CONTEXT: await ChatPromptBuilder.buildDataPart('dimacs', await this.getCurrentDIMACS(), language),
      CONSISTENCY_CONTEXT: await ChatPromptBuilder.buildDataPart('consistency', {
        CONSISTENCY_RESULT: consistencyData.result,
        CONSISTENCY_PROOF: consistencyData.proof
      }, language)
    });
  }

  async onAssistantResponse (content, context = {}) {
    this.setInitialSuccess(Boolean(context.success));
    this.notifyHistoryChanged();
  }

  async onAssistantError () {
    // A failed follow-up question must not invalidate a successful initial check.
    if (!this.hasInitialSuccess()) {
      this.setInitialSuccess(false);
    }
    this.notifyHistoryChanged();
  }

  async createFollowUpPrompt (question) {
    const language = ChatPromptBuilder.normalizeLanguage(I18N.getLocale());
    const template = await this.loadPromptTemplate('consistency_followup.md');

    return ChatPromptBuilder.replacePlaceholders(template, {
      QUESTION: question,
      GFM_CONTEXT: await ChatPromptBuilder.buildDataPart('gfm', this.getCurrentGFM(), language),
      DIMACS_CONTEXT: await ChatPromptBuilder.buildDataPart('dimacs', await this.getCurrentDIMACS(), language)
    });
  }

  async getConsistencyData (model) {
    const result = await this.executeConsistencyAnalysis(model);
    model.setIsConsistent(result.result);

    return {
      result: result.result ? t('ConsistencyCheck.result.consistent') : t('ConsistencyCheck.result.inconsistent'),
      proof: result.result
        ? t('ConsistencyCheck.proof.consistent')
        : t('ConsistencyCheck.proof.inconsistent')
    };
  }

  async executeConsistencyAnalysis (model) {
    const formulae = {
      [FormulaField.VARIABLES]: model.getFormula(FormulaField.VARIABLES),
      [FormulaField.SPASS]: model.getFormula(FormulaField.SPASS)
    };

    const response = await fetch(ROUTE_EXECUTE_ANALYSIS, FetchUtils.getConfig('POST', JSON.stringify({
      solverId: Settings.get(Settings.PREFERRED_SOLVER),
      analysisId: Analysis.CONSISTENCY,
      modelId: model.getId(),
      formulae
    })));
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
      // Some prompt files may exist only in German while translations are still being added.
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
    return t('Start_consistency_check');
  }

  getPlaceholder () {
    return this.hasInitialSuccess() ? t('DefaultChatMode.placeholder') : super.getPlaceholder();
  }

  getPromptTemplateFile () {
    return 'consistency_check.md';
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

module.exports = ConsistencyCheckMode;
