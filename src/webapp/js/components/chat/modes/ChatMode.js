const FetchUtils = require('../../../communication/FetchUtils');
const I18N = require('../../../I18N');
const glencoe = require('../../../../../lib/glencoe-lib');
const t = require('../ChatI18N');

const gfmExporter = new glencoe.GFMExporter();
const FormulaField = glencoe.FormulaField;
const CHAT_HISTORY_LIMIT = 6;
const ROUTE_CONVERT_TO_DIMACS = '/solver/dimacs';

// Base class for all chat tabs. It owns API communication and streaming parsing;
// subclasses only decide how prompts and mode-specific UI are built.
class ChatMode {
  constructor (config) {
    if (new.target === ChatMode) {
      throw new TypeError('ChatMode is abstract and cannot be instantiated directly');
    }

    this.config = config;
    this.historiesByAIModel = new Map();
  }

  getId () {
    return this.config.id;
  }

  getLabel () {
    return t(this.config.labelKey || this.config.label);
  }

  getIconId () {
    return this.config.iconId;
  }

  getPlaceholder () {
    return t(this.config.placeholderKey || this.config.placeholder);
  }

  getAPIUrl () {
    return '/chat';
  }

  getElement () {
    if (!this.element) {
      this.element = this.buildElement();
    }

    return this.element;
  }

  buildElement () {
    return null;
  }

  onActivate () {
    // intentionally left blank
  }

  onDeactivate () {
    // intentionally left blank
  }

  async onAssistantResponse () {
    // Optional hook for modes that need the completed answer, not individual chunks.
    // intentionally left blank
  }

  async onAssistantError () {
    // Optional hook for modes that need to react to failed answers.
    // intentionally left blank
  }

  getHistory () {
    const historyKey = this.getAIModelHistoryKey();

    if (!this.historiesByAIModel.has(historyKey)) {
      this.historiesByAIModel.set(historyKey, []);
    }

    return this.historiesByAIModel.get(historyKey);
  }

  addMessage (role, content) {
    const aiModel = this.getAIModelConfig();
    const message = {
      role,
      content,
      label: role === 'user' ? t('You') : this.getLabel(),
      aiModel: aiModel
        ? {
            provider: aiModel.provider,
            label: aiModel.label
          }
        : null
    };

    this.getHistory().push(message);
    return message;
  }

  notifyHistoryChanged () {
    if (typeof this.config.onHistoryChanged === 'function') {
      this.config.onHistoryChanged(this);
    }
  }

  getRecentChatHistory () {
    return this.getHistory()
      .filter(message => !message.failed && message.content && message.content.trim().length > 0)
      .slice(-CHAT_HISTORY_LIMIT)
      .map(message => {
        return {
          role: message.role,
          content: message.content
        };
      });
  }

  getMessageForRequest (message) {
    const previousPrompt = this.getPromptBeforeLastDomainClarification();

    if (!previousPrompt || !message) {
      return message;
    }

    return [
      'Previous request:',
      previousPrompt,
      '',
      'Clarification:',
      message
    ].join('\n');
  }

  getPromptBeforeLastDomainClarification () {
    const history = this.getHistory();
    const lastMessage = history[history.length - 1];

    if (!this.isDomainClarificationMessage(lastMessage)) {
      return null;
    }

    for (let index = history.length - 2; index >= 0; index--) {
      const message = history[index];
      if (message.role === 'user' && !message.failed && message.content && message.content.trim().length > 0) {
        return message.content;
      }
    }

    return null;
  }

  isDomainClarificationMessage (message) {
    const metadata = message && message.metadata;

    return Boolean(
      metadata &&
      metadata.blocked &&
      metadata.stoppedAt === 'domainGuard' &&
      metadata.domainRoute === 'clarify'
    );
  }

  removeFailedMessages () {
    const history = this.getHistory();
    const cleanHistory = history.filter(message => !message.failed);

    if (cleanHistory.length === history.length) {
      return false;
    }

    // Keep the existing history array object because mode subclasses expose it directly.
    history.splice(0, history.length, ...cleanHistory);
    this.notifyHistoryChanged();
    return true;
  }

  async sendMessage (message, context = {}) {
    if (typeof message !== 'string') {
      throw new TypeError("Argument 'message' must be of type 'string'");
    }

    return this.requestAI({
      mode: this.getId(),
      message,
      context
    });
  }

  async streamMessage (message, onChunk, context = {}) {
    if (typeof message !== 'string') {
      throw new TypeError("Argument 'message' must be of type 'string'");
    }
    if (typeof onChunk !== 'function') {
      throw new TypeError("Argument 'onChunk' must be of type 'function'");
    }
    this.lastStreamMetadata = null;
    const response = await fetch(this.getAPIUrl(), this.getRequestConfig({
      mode: this.getId(),
      message,
      context,
      stream: true
    }));

    await this.checkStreamResponse(response, onChunk);
  }

  async requestAI (body) {
    const response = await fetch(this.getAPIUrl(), this.getRequestConfig(body));
    return this.checkResponse(response);
  }

  getRequestConfig (body) {
    const config = FetchUtils.getConfig('POST', JSON.stringify(this.getRequestBody(body)));
    return config;
  }

  getRequestBody (body) {
    return {
      mode: body.mode,
      message: body.message,
      language: I18N.getLocale(),
      refinementLoopAttempts: body.context && body.context.refinementLoopAttempts,
      context: body.context,
      aiModel: this.getAIModelConfig(),
      stream: Boolean(body.stream)
    };
  }

  getAIModelConfig () {
    return typeof this.config.getAIModelConfig === 'function' ? this.config.getAIModelConfig() : null;
  }

  getAIModelHistoryKey () {
    const aiModel = this.getAIModelConfig();
    return aiModel && aiModel.provider ? aiModel.provider : 'qwen';
  }

  async checkResponse (response) {
    const body = await response.clone().json();
    if (!response.ok) {
      throw new Error(body.message || response.statusText);
    }

    return this.normalizeResponse(body);
  }

  async checkStreamResponse (response, onChunk) {
    if (!response.ok) {
      const body = await response.clone().json();
      throw new Error(body.message || response.statusText);
    }

    await this.readStream(response, onChunk);
  }

  async readStream (response, onChunk) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const result = await reader.read();
      if (result.done) {
        break;
      }

      buffer += decoder.decode(result.value, { stream: true });
      buffer = this.readBufferedLines(buffer, onChunk);
    }

    buffer += decoder.decode();
    this.readBufferedLines(`${buffer}\n`, onChunk);
  }

  readBufferedLines (buffer, onChunk) {
    // The server sends SSE-style lines. Keep the last partial line for the next chunk.
    const lines = buffer.split(/\r?\n/);
    const rest = lines.pop();

    lines.forEach(line => {
      const chunk = this.parseStreamLine(line);
      if (chunk) {
        onChunk(chunk);
      }
    });

    return rest;
  }

  parseStreamLine (line) {
    let data = line.trim();
    if (!data) {
      return '';
    }

    if (data.indexOf('data:') === 0) {
      data = data.substring(5).trim();
    }

    if (data === '[DONE]') {
      return '';
    }

    // ChatRouter wraps streamed content as JSON lines: data: {"content":"..."}.
    const body = JSON.parse(data);
    if (body.error) {
      throw new Error(body.error);
    }
    if (body.metadata) {
      this.lastStreamMetadata = body.metadata;
      return '';
    }

    return body.content || '';
  }

  getLastStreamMetadata () {
    return this.lastStreamMetadata || null;
  }

  normalizeResponse (body) {
    if (body.role && body.content) {
      return body;
    }

    const choice = body.choices && body.choices.length > 0 ? body.choices[0] : null;
    const message = body.message || (choice ? choice.message : null);
    const content = body.content || (message ? message.content : null) || body.response || body.result;

    return {
      role: message ? message.role || 'assistant' : 'assistant',
      mode: this.getId(),
      content: content || ''
    };
  }

  isInputDisabled () {
    return false;
  }

  allowsEmptyMessage () {
    return false;
  }

  getEmptyMessage () {
    return '';
  }

  getPromptTemplateFile () {
    return null;
  }

  getCurrentGFM () {
    const model = this.getCurrentModel();

    if (!model) {
      throw new Error(t('No_FODA_model_is_open'));
    }

    return gfmExporter.export(model);
  }

  getCurrentModel () {
    return typeof this.config.getCurrentModel === 'function' ? this.config.getCurrentModel() : null;
  }

  async getCurrentDIMACS () {
    const model = this.getCurrentModel();

    if (!model) {
      throw new Error(t('No_FODA_model_is_open'));
    }

    const formulae = model.getFormulae();
    return this.getDIMACSForPrompt(model, formulae);
  }

  async getDIMACSForPrompt (model, formulae) {
    if (formulae[FormulaField.DIMACS]) {
      return formulae[FormulaField.DIMACS];
    }

    return this.convertToDIMACSForPrompt(model);
  }

  async convertToDIMACSForPrompt (model) {
    const body = {
      modelId: model.getId(),
      formulae: {
        [FormulaField.VARIABLES]: model.getFormula(FormulaField.VARIABLES),
        [FormulaField.SPASS]: model.getFormula(FormulaField.SPASS)
      }
    };

    const response = await fetch(ROUTE_CONVERT_TO_DIMACS, FetchUtils.getConfig('POST', JSON.stringify(body)));
    const result = await response.clone().json();
    if (!response.ok) {
      throw new Error(result.message || response.statusText);
    }

    model.getFormulae()[FormulaField.DIMACS] = result.result;
    return result.result;
  }
}

module.exports = ChatMode;
