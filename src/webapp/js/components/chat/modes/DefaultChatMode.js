const glencoe = require('../../../../../lib/glencoe-lib');
const ChatPromptBuilder = require('../ChatPromptBuilder');
const ChatMode = require('./ChatMode');
const I18N = require('../../../I18N');
const t = require('../ChatI18N');

const FormulaField = glencoe.FormulaField;

// Optional model context that can be added to normal chat questions.
// Each option maps to a Markdown context template in assets/chat-context.
const MODEL_CONTEXT_OPTIONS = [
  {
    id: 'gfm',
    label: 'GFM'
  },
  {
    id: 'dimacs',
    label: 'DIMACS'
  },
  {
    id: 'spass',
    label: 'SPASS'
  }
];

const gfmExporter = new glencoe.GFMExporter();

class DefaultChatMode extends ChatMode {
  constructor (config) {
    super(config);

    this.optionInputs = new Map();
  }

  buildElement () {
    const container = document.createElement('div');
    container.classList.add('chatModeOptions');

    MODEL_CONTEXT_OPTIONS.forEach(option => {
      const label = document.createElement('label');

      const input = document.createElement('input');
      input.type = 'checkbox';
      input.value = option.id;
      label.appendChild(input);

      const text = document.createElement('span');
      text.textContent = option.label;
      label.appendChild(text);

      this.optionInputs.set(option.id, input);
      container.appendChild(label);
    });

    return container;
  }

  async sendMessage (message, context = {}) {
    return super.sendMessage(await this.createPrompt(message, context), context);
  }

  async streamMessage (message, onChunk, context = {}) {
    return super.streamMessage(await this.createPrompt(message, context), onChunk, context);
  }

  async createPrompt (question, context = {}) {
    const selectedIds = this.getSelectedOptionIds();
    const selectedInformation = await this.getSelectedModelInformation(selectedIds);

    // Keep context metadata for the server/API while the actual prompt text is built below.
    context.question = question;
    context.selectedIds = selectedIds;
    context.selectedModelInformation = selectedInformation;

    const prompt = await ChatPromptBuilder.buildModelQuestionPrompt(question, selectedInformation, {
      language: I18N.getLocale(),
      selectedIds
    });
    return prompt;
  }

  async getSelectedModelInformation (selectedIds = this.getSelectedOptionIds()) {
    const model = this.getCurrentModel();
    const selectedInformation = {};

    if (!model) {
      if (selectedIds.length > 0) {
        throw new Error(t('No_FODA_model_is_open'));
      }

      return selectedInformation;
    }

    const formulae = model.getFormulae();

    if (selectedIds.includes('gfm')) {
      selectedInformation.gfm = gfmExporter.export(model);
    }
    if (selectedIds.includes('dimacs')) {
      selectedInformation.dimacs = await this.getDIMACSForPrompt(model, formulae);
    }
    if (selectedIds.includes('spass')) {
      selectedInformation.spass = formulae[FormulaField.SPASS];
    }

    return selectedInformation;
  }

  isSelected (optionId) {
    const input = this.optionInputs.get(optionId);
    return input ? input.checked : false;
  }

  getSelectedOptionIds () {
    return MODEL_CONTEXT_OPTIONS.filter(option => this.isSelected(option.id)).map(option => option.id);
  }

  getPromptTemplateFile () {
    return this.getSelectedOptionIds().length > 0 ? 'system-with-context.md' : 'system-default.md';
  }
}

module.exports = DefaultChatMode;
