const Component = require('../Component');
const ChatMessage = require('./ChatMessage');
const ChatPromptBuilder = require('./ChatPromptBuilder');
const t = require('./ChatI18N');
const IconButton = require('../IconButton');
const DefaultChatMode = require('./modes/DefaultChatMode');
const GFMChatMode = require('./modes/GFMChatMode');
const ConsistencyCheckMode = require('./modes/ConsistencyCheckMode');
const I18N = require('../../I18N');
const DeadFeatureMode = require('./modes/DeadFeatureMode');

const STORAGE_KEY = 'GLENCOE_CHAT_WINDOW_POSITION';
const DEFAULT_MARGIN = 24;
const DEFAULT_REFINEMENT_LOOP_OPTION = 'standard';

const REFINEMENT_LOOP_OPTIONS = [
  {
    id: 'fast',
    labelKey: 'ChatWindow.refinementLoop.fast',
    attempts: 0
  },
  {
    id: 'standard',
    labelKey: 'ChatWindow.refinementLoop.standard',
    attempts: 3
  },
  {
    id: 'long',
    labelKey: 'ChatWindow.refinementLoop.long',
    attempts: 5
  }
];

const PROMPT_PLACEHOLDER_DESCRIPTIONS = {
  QUESTION: 'ChatPlaceholderDescription.QUESTION',
  MODEL_CONTEXT: 'ChatPlaceholderDescription.MODEL_CONTEXT',
  GFM: 'ChatPlaceholderDescription.GFM',
  DIMACS: 'ChatPlaceholderDescription.DIMACS',
  SPASS: 'ChatPlaceholderDescription.SPASS',
  DESCRIPTION: 'ChatPlaceholderDescription.DESCRIPTION',
  ADJUSTMENT_DESCRIPTION: 'ChatPlaceholderDescription.ADJUSTMENT_DESCRIPTION',
  EXISTING_GFM_JSON: 'ChatPlaceholderDescription.EXISTING_GFM_JSON',
  Example_GFM: 'ChatPlaceholderDescription.Example_GFM',
  Example_CNF: 'ChatPlaceholderDescription.Example_CNF',
  DEAD_FEATURES_RESULT: 'ChatPlaceholderDescription.DEAD_FEATURES_RESULT',
  DEAD_FEATURE_PROOFS: 'ChatPlaceholderDescription.DEAD_FEATURE_PROOFS',
  GFM_CONTEXT: 'ChatPlaceholderDescription.GFM_CONTEXT',
  DIMACS_CONTEXT: 'ChatPlaceholderDescription.DIMACS_CONTEXT',
  SPASS_CONTEXT: 'ChatPlaceholderDescription.SPASS_CONTEXT',
  DEAD_FEATURES_CONTEXT: 'ChatPlaceholderDescription.DEAD_FEATURES_CONTEXT',
  EXISTING_GFM_CONTEXT: 'ChatPlaceholderDescription.EXISTING_GFM_CONTEXT',
  CONSISTENCY_CONTEXT: 'ChatPlaceholderDescription.CONSISTENCY_CONTEXT',
  CONSISTENCY_RESULT: 'ChatPlaceholderDescription.CONSISTENCY_RESULT',
  CONSISTENCY_PROOF: 'ChatPlaceholderDescription.CONSISTENCY_PROOF'
};

const AI_MODELS = [
  {
    id: 'qwen',
    label: 'Qwen (Rigel)',
    api: 'rigel',
    requiresAPIKey: true
  },
  {
    id: 'chatgpt',
    label: 'ChatGPT',
    api: 'openai',
    requiresAPIKey: true
  },
  {
    id: 'gemini',
    label: 'Gemini',
    api: 'gemini',
    requiresAPIKey: true
  },
  {
    id: 'claude',
    label: 'Claude',
    api: 'anthropic',
    requiresAPIKey: true
  }
];

// Central registry for all chat modes shown as tabs in the chat window.
// New modes only need an entry here and a mode class extending ChatMode.
const CHAT_MODES = [
  {
    id: 'chat',
    labelKey: 'Chat',
    iconId: 'chat',
    placeholderKey: 'DefaultChatMode.placeholder',
    ModeClass: DefaultChatMode
  },
  {
    id: 'gfm',
    labelKey: 'GFM',
    iconId: 'account_tree',
    placeholderKey: 'GFMChatMode.placeholder',
    ModeClass: GFMChatMode
  },
  {
    id: 'consistency',
    labelKey: 'Consistency',
    iconId: 'fact_check',
    placeholderKey: 'ConsistencyCheckMode.placeholder',
    ModeClass: ConsistencyCheckMode
  },
  {
    id: 'deadfeature',
    labelKey: 'DeadFeature',
    iconId: 'block',
    placeholderKey: 'DeadFeatureMode.placeholder',
    ModeClass: DeadFeatureMode
  }
];

class ChatWindow extends Component {
  constructor (options = {}) {
    super('section');

    this.options = options;
    this.visible = false;
    this.dragging = false;
    this.sending = false;
    this.pointerId = null;
    this.selectedAIModelId = AI_MODELS[0].id;
    this.selectedRefinementLoopOptionId = DEFAULT_REFINEMENT_LOOP_OPTION;
    this.apiKeys = new Map();
    this.modes = new Map();
    this.modeTabs = new Map();
    this.createModes();
    this.activeMode = this.modes.get(CHAT_MODES[0].id);

    this.element.classList.add('chatWindow', 'hidden');
    this.element.setAttribute('aria-live', 'polite');

    this.buildChildren();
    this.restorePosition();
  }

  createModes () {
    CHAT_MODES.forEach(config => {
      this.modes.set(config.id, new config.ModeClass(Object.assign({}, config, this.options, {
        getAIModelConfig: this.getAIModelConfig.bind(this),
        onHistoryChanged: this.onModeHistoryChanged.bind(this)
      })));
    });
  }

  onModeHistoryChanged (mode) {
    if (mode === this.activeMode) {
      this.updateInput();
      this.renderMessages();
    }
  }

  buildChildren () {
    super.buildChildren();

    this.appendHeader();
    this.appendModeTabs();
    this.appendModeElement();
    this.appendMessages();
    this.appendInput();
    this.appendPromptEditor();
  }

  appendHeader () {
    const header = document.createElement('header');
    header.classList.add('chatWindowHeader');
    header.addEventListener('pointerdown', this.onHeaderPointerDown.bind(this));
    header.addEventListener('pointermove', this.onHeaderPointerMove.bind(this));
    header.addEventListener('pointerup', this.onHeaderPointerUp.bind(this));
    header.addEventListener('pointercancel', this.onHeaderPointerCancel.bind(this));

    const title = document.createElement('h1');
    title.textContent = t('Chat');
    header.appendChild(title);

    header.appendChild(this.createDropDownForAIModels());

    header.appendChild(new IconButton('close', t('Close')).on(IconButton.CLICK, () => {
      this.hide();
    }).getElement());

    this.element.appendChild(header);
  }

  createDropDownForAIModels () {
    const element = document.createElement('div');
    element.classList.add('AIModelsOptions');

    this.aiModelSelect = document.createElement('select');
    this.aiModelSelect.title = t('ChatWindow.aiModelSelectHint');

    AI_MODELS.forEach(model => {
      const option = document.createElement('option');
      option.value = model.id;
      option.textContent = model.label;
      option.selected = model.id === this.selectedAIModelId;
      this.aiModelSelect.appendChild(option);
    });

    this.aiModelSelect.addEventListener('change', () => {
      this.selectedAIModelId = this.aiModelSelect.value;
      this.updateAPIKeyInput();
      this.updateRefinementLoopControl();
      this.renderMessages();
    });
    element.appendChild(this.aiModelSelect);

    this.apiKeyInput = document.createElement('input');
    this.apiKeyInput.type = 'password';
    this.apiKeyInput.placeholder = t('API.Key');
    this.apiKeyInput.title = t('ChatWindow.apiKeyHint');
    this.apiKeyInput.addEventListener('input', () => {
      this.apiKeys.set(this.selectedAIModelId, this.apiKeyInput.value);
    });
    element.appendChild(this.apiKeyInput);

    this.updateAPIKeyInput();

    return element;
  }

  updateAPIKeyInput () {
    const model = this.getSelectedAIModel();
    if (!this.apiKeyInput || !model) {
      return;
    }

    this.apiKeyInput.classList.toggle('hidden', !model.requiresAPIKey);
    this.apiKeyInput.value = this.apiKeys.get(model.id) || '';
  }

  getSelectedAIModel () {
    return AI_MODELS.find(model => model.id === this.selectedAIModelId);
  }

  getAIModelConfig () {
    const model = this.getSelectedAIModel();
    if (!model) {
      return null;
    }

    return {
      provider: model.id,
      label: model.label,
      api: model.api,
      apiKey: model.requiresAPIKey ? this.apiKeys.get(model.id) || '' : ''
    };
  }

  appendModeTabs () {
    this.modeTabsElement = document.createElement('nav');
    this.modeTabsElement.classList.add('chatWindowTabs');

    this.modes.forEach(mode => {
      const tab = this.createModeTab(mode);
      this.modeTabs.set(mode.getId(), tab);
      this.modeTabsElement.appendChild(tab);
    });

    this.element.appendChild(this.modeTabsElement);
    this.updateModeTabs();
  }

  createModeTab (mode) {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.classList.add('chatWindowTab');
    tab.dataset.modeId = mode.getId();
    tab.title = mode.getLabel();
    tab.addEventListener('click', () => {
      this.setMode(mode.getId());
    });

    const icon = document.createElement('span');
    icon.classList.add('icon');
    icon.textContent = mode.getIconId();
    tab.appendChild(icon);

    const label = document.createElement('span');
    label.classList.add('label');
    label.textContent = mode.getLabel();
    tab.appendChild(label);

    return tab;
  }

  appendModeElement () {
    this.modeElementContainer = document.createElement('div');
    this.modeElementContainer.classList.add('chatWindowModeElement');
    // Mode-specific controls can change the active placeholder or later options.
    this.modeElementContainer.addEventListener('change', () => {
      this.updateInput();
    });
    this.element.appendChild(this.modeElementContainer);
    this.renderModeElement();
  }

  appendMessages () {
    this.messages = document.createElement('div');
    this.messages.classList.add('chatWindowMessages');

    this.placeholder = document.createElement('p');
    this.placeholder.classList.add('chatWindowPlaceholder');
    this.placeholder.textContent = t('chatWindowPlaceholder');
    this.messages.appendChild(this.placeholder);

    this.element.appendChild(this.messages);
  }

  appendInput () {
    const inputBar = document.createElement('form');
    inputBar.classList.add('chatWindowInput');
    inputBar.addEventListener('submit', event => {
      event.preventDefault();
      this.sendMessage();
    });

    this.input = document.createElement('input');
    this.input.type = 'text';
    this.input.placeholder = this.activeMode.getPlaceholder();
    inputBar.appendChild(this.input);

    this.sendButton = new IconButton('send', t('Send'));
    this.sendButton.getElement().type = 'submit';
    inputBar.appendChild(this.sendButton.getElement());

    this.element.appendChild(inputBar);
  }

  setMode (modeId) {
    const mode = this.modes.get(modeId);
    if (!mode || mode === this.activeMode) {
      return;
    }

    this.activeMode.onDeactivate();
    this.activeMode = mode;
    this.activeMode.onActivate();
    this.updateModeTabs();
    this.renderModeElement();
    this.updateInput();
    this.renderMessages();
    this.emit(ChatWindow.MODE_CHANGED, mode);
  }

  updateModeTabs () {
    this.modeTabs.forEach((tab, modeId) => {
      const active = modeId === this.activeMode.getId();
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  renderModeElement () {
    this.modeElementContainer.textContent = '';

    const content = document.createElement('div');
    content.classList.add('chatWindowModeContent');

    const modeElement = this.activeMode.getElement();
    if (modeElement) {
      content.appendChild(modeElement);
    }

    const actions = document.createElement('div');
    actions.classList.add('chatWindowModeActions');
    actions.appendChild(this.createRefinementLoopControl());
    actions.appendChild(this.createPromptEditorButton());

    this.modeElementContainer.classList.remove('hidden');
    this.modeElementContainer.appendChild(content);
    this.modeElementContainer.appendChild(actions);
    this.updateRefinementLoopControl();
  }

  createPromptEditorButton () {
    return new IconButton('edit_note', t('Systemprompt.edit')).on(IconButton.CLICK, () => {
      this.openPromptEditor();
    }).getElement();
  }

  createRefinementLoopControl () {
    const container = document.createElement('div');
    container.classList.add('chatRefinementLoopControl');

    this.refinementLoopButton = new IconButton('tune', t('ChatWindow.refinementLoop.hint')).on(IconButton.CLICK, () => {
      this.refinementLoopMenu.classList.toggle('hidden');
    }).getElement();
    container.appendChild(this.refinementLoopButton);

    this.refinementLoopMenu = document.createElement('div');
    this.refinementLoopMenu.classList.add('chatRefinementLoopMenu', 'hidden');

    REFINEMENT_LOOP_OPTIONS.forEach(option => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.refinementLoopOptionId = option.id;
      button.textContent = t(option.labelKey);
      button.addEventListener('click', () => {
        this.selectedRefinementLoopOptionId = option.id;
        this.refinementLoopMenu.classList.add('hidden');
        this.updateRefinementLoopControl();
      });
      this.refinementLoopMenu.appendChild(button);
    });

    container.appendChild(this.refinementLoopMenu);
    return container;
  }

  updateRefinementLoopControl () {
    if (!this.refinementLoopButton || !this.refinementLoopMenu) {
      return;
    }

    const visible = this.isRefinementLoopControlAvailable();
    this.refinementLoopButton.classList.toggle('hidden', !visible);
    this.refinementLoopMenu.classList.add('hidden');
    this.refinementLoopButton.title = `${t('ChatWindow.refinementLoop.hint')}: ${this.getSelectedRefinementLoopOptionLabel()}`;

    Array.from(this.refinementLoopMenu.children).forEach(button => {
      button.classList.toggle('active', button.dataset.refinementLoopOptionId === this.selectedRefinementLoopOptionId);
    });
  }

  isRefinementLoopControlAvailable () {
    const model = this.getSelectedAIModel();
    return Boolean(model && model.api === 'rigel');
  }

  getSelectedRefinementLoopOption () {
    return REFINEMENT_LOOP_OPTIONS.find(option => option.id === this.selectedRefinementLoopOptionId) ||
      REFINEMENT_LOOP_OPTIONS.find(option => option.id === DEFAULT_REFINEMENT_LOOP_OPTION);
  }

  getSelectedRefinementLoopOptionLabel () {
    const option = this.getSelectedRefinementLoopOption();
    return option ? t(option.labelKey) : '';
  }

  getRefinementLoopAttempts () {
    const option = this.getSelectedRefinementLoopOption();
    return this.isRefinementLoopControlAvailable() && option ? option.attempts : 0;
  }

  appendPromptEditor () {
    this.promptEditor = document.createElement('section');
    this.promptEditor.classList.add('chatPromptEditor', 'hidden');

    const header = document.createElement('header');
    const title = document.createElement('h2');
    title.textContent = t('Systemprompt');
    header.appendChild(title);

    const actions = document.createElement('div');
    actions.classList.add('chatPromptEditorActions');

    const resetButton = document.createElement('button');
    resetButton.type = 'button';
    resetButton.textContent = t('Systemprompt.Restore_Original');
    resetButton.addEventListener('click', () => {
      this.restoreOriginalPrompt();
    });
    actions.appendChild(resetButton);

    const saveButton = document.createElement('button');
    saveButton.type = 'button';
    saveButton.textContent = t('Save');
    saveButton.addEventListener('click', () => {
      this.savePromptOverride();
    });
    actions.appendChild(saveButton);

    header.appendChild(actions);

    header.appendChild(new IconButton('close', t('Close')).on(IconButton.CLICK, () => {
      this.hidePromptEditor();
    }).getElement());
    this.promptEditor.appendChild(header);

    this.promptPlaceholderInfo = document.createElement('div');
    this.promptPlaceholderInfo.classList.add('chatPromptPlaceholders');
    this.promptEditor.appendChild(this.promptPlaceholderInfo);

    this.promptEditorTextarea = document.createElement('textarea');
    this.promptEditorTextarea.spellcheck = false;
    this.promptEditorTextarea.addEventListener('input', () => {
      this.updatePromptPlaceholderInfo();
    });
    this.promptEditor.appendChild(this.promptEditorTextarea);
    this.element.appendChild(this.promptEditor);
  }

  async openPromptEditor () {
    const file = this.activeMode.getPromptTemplateFile();
    if (!file) {
      return;
    }

    this.promptEditorFile = file;
    this.promptEditorLanguage = ChatPromptBuilder.normalizeLanguage(I18N.getLocale());
    this.promptEditorTextarea.value = await ChatPromptBuilder.loadTemplate(file, this.promptEditorLanguage);
    this.updatePromptPlaceholderInfo();
    this.promptEditor.classList.remove('hidden');
    this.promptEditorTextarea.focus();
  }

  hidePromptEditor () {
    this.promptEditor.classList.add('hidden');
  }

  savePromptOverride () {
    ChatPromptBuilder.setTemplateOverride(this.promptEditorFile, this.promptEditorLanguage, this.promptEditorTextarea.value);
    this.hidePromptEditor();
  }

  async restoreOriginalPrompt () {
    ChatPromptBuilder.clearTemplateOverride(this.promptEditorFile, this.promptEditorLanguage);
    this.promptEditorTextarea.value = await ChatPromptBuilder.loadOriginalTemplate(this.promptEditorFile, this.promptEditorLanguage);
    this.updatePromptPlaceholderInfo();
  }

  updatePromptPlaceholderInfo () {
    const placeholders = this.getPromptPlaceholders(this.promptEditorTextarea.value);
    this.promptPlaceholderInfo.textContent = '';

    if (placeholders.length === 0) {
      this.promptPlaceholderInfo.textContent = t('Systemprompt.No_Placeholder');
      return;
    }

    const label = document.createElement('span');
    label.classList.add('label');
    label.textContent = t('Placeholder:');
    this.promptPlaceholderInfo.appendChild(label);

    placeholders.forEach(placeholder => {
      const item = document.createElement('span');
      item.classList.add('placeholder');
      item.title = this.getPromptPlaceholderDescription(placeholder);
      item.textContent = `{${placeholder}} ${this.getPromptPlaceholderDescription(placeholder)}`;
      this.promptPlaceholderInfo.appendChild(item);
    });
  }

  getPromptPlaceholders (template) {
    return Array.from(new Set(Array.from(template.matchAll(/\{([A-Za-z0-9_]+)\}/g)).map(match => match[1]))).sort();
  }

  getPromptPlaceholderDescription (placeholder) {
    const descriptionKey = PROMPT_PLACEHOLDER_DESCRIPTIONS[placeholder];
    return descriptionKey ? t(descriptionKey) : t('Systemprompt.Automatically_Replaced');
  }

  updateInput () {
    if (this.input) {
      this.input.placeholder = this.activeMode.getPlaceholder();
      this.input.disabled = this.sending || this.activeMode.isInputDisabled();
    }
  }

  async sendMessage () {
    if (this.sending) {
      return;
    }

    const requestMode = this.activeMode;
    const content = this.input.value.trim();
    if (!content && !requestMode.allowsEmptyMessage()) {
      return;
    }

    requestMode.removeFailedMessages();

    const userMessage = content || requestMode.getEmptyMessage();
    const aiModelValidationMessage = this.getAIModelValidationMessage();
    if (aiModelValidationMessage) {
      this.input.value = '';
      const user = this.addMessage('user', userMessage, requestMode);
      const assistant = this.addMessage('assistant', aiModelValidationMessage, requestMode);
      user.record.failed = true;
      assistant.record.failed = true;
      return;
    }

    const serverMessage = requestMode.getMessageForRequest(content);
    const requestContext = {
      chatHistory: requestMode.getRecentChatHistory(),
      userPrompt: serverMessage,
      originalUserPrompt: content,
      refinementLoopAttempts: this.getRefinementLoopAttempts()
    };

    this.input.value = '';
    const user = this.addMessage('user', userMessage, requestMode);
    this.setSending(true);

    let assistant = null;
    try {
      assistant = this.addMessage('assistant', '', requestMode);
      assistant.record.loading = true;
      assistant.component.setLoading(true);
      // Stream chunks directly into the assistant message so the answer appears token by token.
      await requestMode.streamMessage(serverMessage, chunk => {
        assistant.record.loading = false;
        assistant.component.setLoading(false);
        assistant.record.content += chunk;
        assistant.component.appendContent(chunk);
        this.messages.scrollTop = this.messages.scrollHeight;
      }, requestContext);
      // Modes can react once the full answer is available, e.g. importing a returned GFM.
      assistant.record.metadata = requestMode.getLastStreamMetadata();
      this.applyGuardDisplayMessage(assistant);
      this.updateMessageMeta(assistant);
      await requestMode.onAssistantResponse(assistant.record.content, {
        userMessage,
        chatHistory: requestContext.chatHistory,
        metadata: assistant.record.metadata,
        success: true
      });
    } catch (error) {
      user.record.failed = true;
      if (assistant) {
        assistant.record.failed = true;
        assistant.record.loading = false;
        assistant.record.content = error.message;
        assistant.component.setContent(error.message);
      } else {
        assistant = this.addMessage('assistant', error.message, requestMode);
        assistant.record.failed = true;
      }
      await requestMode.onAssistantError(error, {
        userMessage,
        chatHistory: requestContext.chatHistory,
        success: false
      });
    } finally {
      if (assistant) {
        assistant.record.loading = false;
        assistant.component.setLoading(false);
      }
      this.refreshModeMessages(requestMode);
      this.setSending(false);
    }
  }

  refreshModeMessages (mode) {
    if (mode !== this.activeMode) {
      return;
    }

    this.updateInput();
    this.renderMessages();
  }

  getAIModelValidationMessage () {
    const model = this.getSelectedAIModel();
    if (!model || !model.requiresAPIKey) {
      return null;
    }

    const apiKey = this.apiKeys.get(model.id) || '';
    if (apiKey.trim().length > 0) {
      return null;
    }

    return t('ChatProvider.apiKeyMissing_provider', {
      provider: model.label
    });
  }

  applyGuardDisplayMessage (assistant) {
    const message = this.getGuardDisplayMessage(assistant.record.metadata);
    if (!message) {
      return;
    }

    assistant.record.content = message;
    assistant.component.setContent(message);
  }

  updateMessageMeta (message) {
    const metaText = this.getResponseDurationText(message.record.metadata);
    message.record.meta = metaText;
    message.component.setMeta(metaText);
  }

  getResponseDurationText (metadata) {
    const durationMs = this.getResponseDurationMs(metadata);
    if (typeof durationMs !== 'number') {
      return '';
    }

    return t('ChatWindow.responseDuration_ms', {
      duration: this.formatDuration(durationMs)
    });
  }

  getResponseDurationMs (metadata) {
    if (!metadata || !metadata.timingsMs) {
      return null;
    }

    return typeof metadata.timingsMs.total === 'number' ? metadata.timingsMs.total : null;
  }

  formatDuration (durationMs) {
    if (durationMs < 1000) {
      return `${Math.round(durationMs)} ms`;
    }

    return `${(durationMs / 1000).toFixed(1)} s`;
  }

  getGuardDisplayMessage (metadata) {
    if (!metadata || !metadata.blocked) {
      return null;
    }

    if (metadata.stoppedAt === 'safeGuard') {
      return t('ChatWindow.guard.domainMessage');
    }

    if (metadata.stoppedAt === 'domainGuard' && metadata.domainRoute === 'clarify') {
      return t('ChatWindow.guard.clarifyMessage');
    }

    if (metadata.stoppedAt === 'domainGuard') {
      return t('ChatWindow.guard.domainMessage');
    }

    return null;
  }

  addMessage (role, content, mode) {
    const message = (mode || this.activeMode).addMessage(role, content);

    return {
      record: message,
      component: this.appendMessage(message)
    };
  }

  renderMessages () {
    this.messages.textContent = '';

    const history = this.getActiveHistory();
    if (history.length === 0) {
      this.messages.appendChild(this.placeholder);
      this.placeholder.classList.remove('hidden');
      return;
    }

    this.placeholder.classList.add('hidden');
    history.forEach(message => {
      this.appendMessage(message);
    });

    this.messages.scrollTop = this.messages.scrollHeight;
  }

  appendMessage (message) {
    this.placeholder.classList.add('hidden');

    const chatMessage = new ChatMessage(message.role, message.content, message.label);
    chatMessage.setLoading(Boolean(message.loading));
    chatMessage.setMeta(message.meta || this.getResponseDurationText(message.metadata));
    this.messages.appendChild(chatMessage.getElement());
    this.messages.scrollTop = this.messages.scrollHeight;
    return chatMessage;
  }

  getActiveHistory () {
    return this.activeMode.getHistory();
  }

  setSending (value) {
    this.sending = value;
    this.input.disabled = value || this.activeMode.isInputDisabled();
    this.sendButton.setDisabled(value);
  }

  show () {
    this.visible = true;
    this.element.classList.remove('hidden');
    this.emit(ChatWindow.SHOW);
  }

  hide () {
    this.visible = false;
    this.element.classList.add('hidden');
    this.emit(ChatWindow.HIDE);
  }

  toggle () {
    if (this.visible) {
      this.hide();
    } else {
      this.show();
    }
  }

  onHeaderPointerDown (event) {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }

    if (event.target.closest('button, input, select, label')) {
      return;
    }

    const box = this.element.getBoundingClientRect();

    this.dragging = true;
    this.pointerId = event.pointerId;
    this.startX = event.clientX;
    this.startY = event.clientY;
    this.startLeft = box.left;
    this.startTop = box.top;

    event.currentTarget.setPointerCapture(event.pointerId);
    this.element.classList.add('dragging');
  }

  onHeaderPointerMove (event) {
    if (!this.dragging || event.pointerId !== this.pointerId) {
      return;
    }

    this.setPosition(
      this.startLeft + event.clientX - this.startX,
      this.startTop + event.clientY - this.startY
    );
  }

  onHeaderPointerUp (event) {
    if (!this.dragging || event.pointerId !== this.pointerId) {
      return;
    }

    this.stopDragging(event.currentTarget, event.pointerId);
    this.savePosition();
  }

  onHeaderPointerCancel (event) {
    if (event.pointerId === this.pointerId) {
      this.stopDragging(event.currentTarget, event.pointerId);
    }
  }

  stopDragging (target, pointerId) {
    this.dragging = false;
    this.pointerId = null;
    this.element.classList.remove('dragging');

    if (target.hasPointerCapture(pointerId)) {
      target.releasePointerCapture(pointerId);
    }
  }

  setPosition (left, top) {
    const box = this.element.getBoundingClientRect();
    const maxLeft = window.innerWidth - box.width - DEFAULT_MARGIN;
    const maxTop = window.innerHeight - box.height - DEFAULT_MARGIN;

    left = Math.max(DEFAULT_MARGIN, Math.min(left, maxLeft));
    top = Math.max(DEFAULT_MARGIN, Math.min(top, maxTop));

    this.element.style.left = `${left}px`;
    this.element.style.top = `${top}px`;
    this.element.style.right = 'auto';
    this.element.style.bottom = 'auto';
  }

  savePosition () {
    const box = this.element.getBoundingClientRect();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        left: box.left,
        top: box.top
      }));
    } catch (error) {
      // Ignore unavailable local storage.
    }
  }

  restorePosition () {
    const position = this.getStoredPosition();

    if (!position || !this.isValidPosition(position)) {
      return;
    }

    this.element.style.left = `${position.left}px`;
    this.element.style.top = `${position.top}px`;
    this.element.style.right = 'auto';
    this.element.style.bottom = 'auto';
  }

  isValidPosition (position) {
    // Stored positions can become invalid after resizing the browser or changing monitors.
    if (!Number.isFinite(position.left) || !Number.isFinite(position.top)) {
      return false;
    }

    return position.left >= 0 &&
      position.top >= 0 &&
      position.left < window.innerWidth - DEFAULT_MARGIN &&
      position.top < window.innerHeight - DEFAULT_MARGIN;
  }

  getStoredPosition () {
    let value = null;
    try {
      value = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }

    if (!value) {
      return null;
    }

    try {
      return JSON.parse(value);
    } catch (error) {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (error) {
        // Ignore unavailable local storage.
      }
      return null;
    }
  }
}

ChatWindow.SHOW = 'GLENCOE_CHATWINDOW_SHOW';
ChatWindow.HIDE = 'GLENCOE_CHATWINDOW_HIDE';
ChatWindow.MODE_CHANGED = 'GLENCOE_CHATWINDOW_MODE_CHANGED';

module.exports = ChatWindow;
