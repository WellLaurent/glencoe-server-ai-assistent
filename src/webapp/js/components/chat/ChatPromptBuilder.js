const TEMPLATE_BASE_PATH = '/chat/prompts';
const DEFAULT_LANGUAGE = 'de';
const OVERRIDE_STORAGE_KEY = 'GLENCOE_CHAT_PROMPT_OVERRIDES';

const SYSTEM_DEFAULT_TEMPLATE = 'system-default.md';
const SYSTEM_WITH_CONTEXT_TEMPLATE = 'system-with-context.md';
// const SYSTEM_CONSISTENCY_CHECK_TEMPLATE = 'consistency_check.md';

const INFORMATION_TEMPLATES = {
  gfm: {
    file: 'gfm.md',
    placeholder: 'GFM'
  },
  dimacs: {
    file: 'dimacs.md',
    placeholder: 'DIMACS'
  },
  spass: {
    file: 'spass.md',
    placeholder: 'SPASS'
  },
  deadFeatures: {
    file: 'dead_features_result.md',
    placeholder: null
  },
  consistency: {
    file: 'consistency_result.md',
    placeholder: null
  }
};

class ChatPromptBuilderStorage {
  static load () {
    try {
      return JSON.parse(window.localStorage.getItem(OVERRIDE_STORAGE_KEY)) || {};
    } catch (error) {
      return {};
    }
  }

  static store (overrides) {
    try {
      window.localStorage.setItem(OVERRIDE_STORAGE_KEY, JSON.stringify(overrides));
    } catch (error) {
      // Ignore unavailable local storage.
    }
  }
}

// Browser-side cache so repeated questions do not refetch unchanged Markdown templates.
const templateCache = new Map();
const promptOverrides = ChatPromptBuilderStorage.load();

class ChatPromptBuilder {
  static async buildModelQuestionPrompt (question, selectedInformation = {}, options = {}) {
    const language = ChatPromptBuilder.normalizeLanguage(options.language);
    const selectedIds = options.selectedIds || ChatPromptBuilder.getSelectedInformationIds(selectedInformation);

    if (selectedIds.length === 0) {
      const template = await ChatPromptBuilder.loadTemplate(SYSTEM_DEFAULT_TEMPLATE, language);
      return ChatPromptBuilder.replacePlaceholders(template, {
        QUESTION: question
      });
    }

    const modelContext = await ChatPromptBuilder.buildModelContext(selectedIds, selectedInformation, language);
    const template = await ChatPromptBuilder.loadTemplate(SYSTEM_WITH_CONTEXT_TEMPLATE, language);

    return ChatPromptBuilder.replacePlaceholders(template, {
      QUESTION: question,
      MODEL_CONTEXT: modelContext
    });
  }

  static getSelectedInformationIds (selectedInformation) {
    return Object.keys(selectedInformation).filter(id => selectedInformation[id] !== undefined && selectedInformation[id] !== null && selectedInformation[id] !== '');
  }

  static async buildModelContext (selectedIds, selectedInformation, language) {
    const sections = await Promise.all(selectedIds.map(id => ChatPromptBuilder.buildModelContextSection(id, selectedInformation[id], language)));

    return sections.join('\n\n');
  }

  static async buildModelContextSection (id, value, language) {
    const informationTemplate = INFORMATION_TEMPLATES[id];
    const promptValue = ChatPromptBuilder.prepareValueForPrompt(id, value);

    if (!informationTemplate) {
      // Fallback keeps future context types usable before a dedicated template exists.
      return `${id.toUpperCase()}:\n\n${promptValue}`;
    }

    const template = await ChatPromptBuilder.loadTemplate(informationTemplate.file, language);

    return ChatPromptBuilder.replacePlaceholders(template, {
      [informationTemplate.placeholder]: promptValue
    });
  }

  static async buildDataPart (id, values, language) {
    const informationTemplate = INFORMATION_TEMPLATES[id];
    if (!informationTemplate) {
      throw new Error(`Unknown chat prompt data part: ${id}`);
    }

    const template = await ChatPromptBuilder.loadTemplate(informationTemplate.file, language);
    const promptValues = ChatPromptBuilder.prepareValueForPrompt(id, values);
    const objectValues = promptValues && typeof promptValues === 'object' ? promptValues : {};
    const replacements = informationTemplate.placeholder
      ? Object.assign({ [informationTemplate.placeholder]: promptValues }, objectValues)
      : promptValues;

    return ChatPromptBuilder.replacePlaceholders(template, replacements);
  }

  static prepareValueForPrompt (id, value) {
    return id === 'gfm' ? ChatPromptBuilder.prepareGFMForPrompt(value) : value;
  }

  static prepareGFMForPrompt (value) {
    const gfm = ChatPromptBuilder.parseGFMValue(value);

    if (!gfm) {
      return value;
    }

    delete gfm.checks;
    delete gfm.conjectures;
    delete gfm.configurations;

    ChatPromptBuilder.markComplexConstraints(gfm);

    return JSON.stringify(gfm, null, 2);
  }

  static parseGFMValue (value) {
    if (!value) {
      return null;
    }

    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch (error) {
        return null;
      }
    }

    return JSON.parse(JSON.stringify(value));
  }

  static markComplexConstraints (gfm) {
    if (!gfm.constraints || typeof gfm.constraints !== 'object') {
      return;
    }

    for (const constraintId in gfm.constraints) {
      const constraint = gfm.constraints[constraintId];

      if (constraint && typeof constraint === 'object' && !Array.isArray(constraint)) {
        constraint.complex = !ChatPromptBuilder.isSimpleGraphConstraint(constraint);
      }
    }
  }

  static isSimpleGraphConstraint (constraint) {
    return (
      (constraint.type === 'ImpliesTerm' || constraint.type === 'ExcludesTerm') &&
      Array.isArray(constraint.operands) &&
      constraint.operands.length === 2 &&
      constraint.operands.every(operand => operand && operand.type === 'FeatureTerm')
    );
  }

  static async loadTemplate (file, language) {
    const normalizedLanguage = ChatPromptBuilder.normalizeLanguage(language);
    const cacheKey = `${normalizedLanguage}/${file}`;
    const override = ChatPromptBuilder.getTemplateOverride(file, normalizedLanguage);

    if (override !== null) {
      return override;
    }

    if (templateCache.has(cacheKey)) {
      return templateCache.get(cacheKey);
    }

    const template = await ChatPromptBuilder.loadOriginalTemplate(file, normalizedLanguage);
    templateCache.set(cacheKey, template);

    return template;
  }

  static async loadOriginalTemplate (file, language) {
    const normalizedLanguage = ChatPromptBuilder.normalizeLanguage(language);
    const response = await fetch(`${TEMPLATE_BASE_PATH}/${normalizedLanguage}/${file}`);

    if (!response.ok) {
      throw new Error(`Could not load chat prompt template: ${file}`);
    }

    return response.text();
  }

  static setTemplateOverride (file, language, template) {
    promptOverrides[ChatPromptBuilder.getTemplateKey(file, language)] = template;
    ChatPromptBuilderStorage.store(promptOverrides);
  }

  static clearTemplateOverride (file, language) {
    delete promptOverrides[ChatPromptBuilder.getTemplateKey(file, language)];
    ChatPromptBuilderStorage.store(promptOverrides);
  }

  static getTemplateOverride (file, language) {
    const key = ChatPromptBuilder.getTemplateKey(file, language);
    return Object.prototype.hasOwnProperty.call(promptOverrides, key) ? promptOverrides[key] : null;
  }

  static getTemplateKey (file, language) {
    return `${ChatPromptBuilder.normalizeLanguage(language)}/${file}`;
  }

  static replacePlaceholders (template, values) {
    let result = template;

    // Simple placeholder replacement is enough because templates are controlled assets.
    for (const key in values) {
      result = result.split(`{${key}}`).join(values[key]);
    }

    return result;
  }

  static normalizeLanguage (language) {
    const value = language || DEFAULT_LANGUAGE;

    return value.toLowerCase().indexOf('de') === 0 ? 'de' : 'en';
  }
}

module.exports = ChatPromptBuilder;
