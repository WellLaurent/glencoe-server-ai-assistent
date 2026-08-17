const glencoe = require('../../../../../lib/glencoe-lib');
const ChatPromptBuilder = require('../ChatPromptBuilder');
const ChatMode = require('./ChatMode');
const I18N = require('../../../I18N');
const t = require('../ChatI18N');

const Importer = glencoe.Importer;

// Mode for creating or adjusting GFM models with AI.
// The prompt is built from Markdown templates and the response is imported as GFM JSON.
class GFMChatMode extends ChatMode {
  constructor (config) {
    super(config);

    this.updateCurrentModelInput = null;
  }

  buildElement () {
    const container = document.createElement('div');
    container.classList.add('chatModeOptions');

    const label = document.createElement('label');

    this.updateCurrentModelInput = document.createElement('input');
    this.updateCurrentModelInput.type = 'checkbox';
    label.appendChild(this.updateCurrentModelInput);

    const text = document.createElement('span');
    text.textContent = t('Customize_the_current_model');
    label.appendChild(text);

    container.appendChild(label);

    return container;
  }

  async sendMessage (message, context = {}) {
    return super.sendMessage(await this.createPrompt(message), this.getContext(context));
  }

  async streamMessage (message, onChunk, context = {}) {
    return super.streamMessage(await this.createPrompt(message), onChunk, this.getContext(context));
  }

  async onAssistantResponse (content) {
    // GFM responses are expected to be complete JSON objects once streaming is finished.
    const models = await this.importGFM(content);

    models.forEach(model => {
      if (typeof this.config.importGFMModel === 'function') {
        this.config.importGFMModel(model, {
          target: this.shouldUpdateCurrentModel() ? 'current' : 'new'
        });
      }
    });
  }

  getPlaceholder () {
    return this.shouldUpdateCurrentModel() ? t('Enter_adjustments_to_the_GFM_here') : t('Describe_the_new_GFM_here');
  }

  getContext (context = {}) {
    return Object.assign({}, context, {
      outputFormat: 'gfm',
      gfmTarget: this.shouldUpdateCurrentModel() ? 'current' : 'new'
    });
  }

  shouldUpdateCurrentModel () {
    return Boolean(this.updateCurrentModelInput && this.updateCurrentModelInput.checked);
  }

  getPromptTemplateFile () {
    return this.shouldUpdateCurrentModel() ? 'gfm_adjust.md' : 'gfm_build.md';
  }

  async createPrompt (description) {
    // Build mode uses only the user description; adjust mode also injects the current GFM.
    const template = await this.loadPromptTemplate(this.getPromptTemplateFile());
    const language = ChatPromptBuilder.normalizeLanguage(I18N.getLocale());
    const existingGFM = this.shouldUpdateCurrentModel() ? ChatPromptBuilder.prepareGFMForPrompt(this.getCurrentGFM()) : '';
    const existingGFMContext = this.shouldUpdateCurrentModel()
      ? await ChatPromptBuilder.buildDataPart('gfm', existingGFM, language)
      : '';

    return ChatPromptBuilder.replacePlaceholders(template, {
      DESCRIPTION: description,
      ADJUSTMENT_DESCRIPTION: description,
      EXISTING_GFM_JSON: existingGFM,
      EXISTING_GFM_CONTEXT: existingGFMContext
    });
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

  importGFM (content) {
    return new Promise((resolve, reject) => {
      const importer = new glencoe.GFMImporter();

      importer.on(Importer.ERROR, reject);
      importer.once(Importer.COMPLETE, () => {
        resolve(Array.from(importer.getModels()));
      });

      importer.import(this.extractJSON(content));
    });
  }

  extractJSON (content) {
    const trimmedContent = content.trim();
    // Accept clean JSON and JSON wrapped in Markdown fences, because models often return fences.
    const fencedJSON = trimmedContent.match(/```(?:json)?\s*([\s\S]*?)```/i);

    if (fencedJSON) {
      return fencedJSON[1].trim();
    }

    const start = trimmedContent.indexOf('{');
    const end = trimmedContent.lastIndexOf('}');

    if (start === -1 || end === -1 || end <= start) {
      throw new Error(t('The_AI_response_does_not_contain_valid_GFM_JSON'));
    }

    return trimmedContent.substring(start, end + 1);
  }
}

module.exports = GFMChatMode;
