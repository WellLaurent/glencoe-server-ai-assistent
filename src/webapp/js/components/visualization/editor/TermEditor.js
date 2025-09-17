const glencoe = require('../../../../../lib/glencoe-lib');
const Common = glencoe.Common;
const HTML = glencoe.HTML;
const TermParser = glencoe.TermParser;

const PropertiesForm = require('../../overlays/PropertiesForm');
const Toast = require('../../../common/Toast');

const TAG_TYPE_FEATURE = 'feature';
const TAG_TYPE_TERM = 'term';

const DEFAULT_TAGS = [
  ['not()', TAG_TYPE_TERM],
  ['equiv()', TAG_TYPE_TERM],
  ['excludes()', TAG_TYPE_TERM],
  ['implies()', TAG_TYPE_TERM],
  ['and()', TAG_TYPE_TERM],
  ['or()', TAG_TYPE_TERM],
  ['xor()', TAG_TYPE_TERM],
  [',', 'comma']
];

const DATA_ATTRIBUTE_TYPE = 'data-type';

const CSS_CLASS_SELECTED = 'selected';

class TermEditor extends PropertiesForm {
  constructor (id) {
    super(id, document.querySelector('main'));

    this.element.classList.add('termEditor');
  }

  buildChildren () {
    super.buildChildren();

    const formulaContainer = document.createElement('div');
    formulaContainer.classList.add('formula');

    this.caretContainer = document.createElement('div');
    this.caret = document.createElement('span');
    this.caretContainer.appendChild(this.caret);
    formulaContainer.appendChild(this.caretContainer);

    this.textarea = document.createElement('textarea');
    this.textarea.required = true;
    formulaContainer.appendChild(this.textarea);

    this.textarea.addEventListener('keydown', event => {
      if (this.isAutoCompletionVisible()) {
        switch (event.key) {
          case 'ArrowUp':
            event.preventDefault();
            this.setAutoCompletionIndex(this.selectedAutoCompletionIndex - 1);
            break;
          case 'ArrowDown':
            event.preventDefault();
            this.setAutoCompletionIndex(this.selectedAutoCompletionIndex + 1);
            break;
          case 'Tab':
          case 'Enter':
            event.preventDefault();
            this.insertAutoCompletionOption(this.autoCompletionList.children[this.selectedAutoCompletionIndex]);
            break;
          case 'ArrowLeft':
          case 'ArrowRight':
          case 'Backspace':
          case 'Delete':
            this.hideAutoCompletion();
            break;
        }
      }
    });

    this.textarea.addEventListener('input', () => {
      this.textBeforeCaret = this.textarea.value.substring(0, this.textarea.selectionStart);

      if (this.autoCompletionList.childElementCount === 0 || this.autoCompletionList.style.visibility === 'hidden') {
        this.caretIndex = Math.max(this.textBeforeCaret.lastIndexOf(','), this.textBeforeCaret.lastIndexOf('('), this.textBeforeCaret.lastIndexOf(' '), this.textBeforeCaret.lastIndexOf('\n'));
      }

      const currentInput = this.textBeforeCaret.substring(this.caretIndex + 1).toLowerCase();

      const showOnlyFeatureOptions = currentInput.charAt(0) === '"';
      const autoCompletionOptions = showOnlyFeatureOptions ? this.featureOptions : this.autoCompletionOptions;

      if (currentInput.length > 0) {
        HTML.removeChildNodes(this.autoCompletionList);

        for (const [option, optionType] of autoCompletionOptions) {
          if (option.toLowerCase().includes(currentInput.toLowerCase())) {
            const autoCompletionOption = document.createElement('li');
            autoCompletionOption.textContent = option;
            autoCompletionOption.setAttribute(DATA_ATTRIBUTE_TYPE, optionType);
            autoCompletionOption.title = option;
            this.autoCompletionList.appendChild(autoCompletionOption);
          }
        }

        if (this.autoCompletionList.childElementCount > 0) {
          this.setAutoCompletionIndex(0);

          this.textBeforeCaret = this.textBeforeCaret.substring(0, this.textarea.selectionStart - currentInput.length);
          this.caretContainer.textContent = this.textBeforeCaret;

          this.caretContainer.appendChild(this.caret);

          this.textAfterCaret = this.textarea.value.substring(this.textarea.selectionEnd, this.textarea.value.length);
          const afterCaretNode = document.createTextNode(this.textAfterCaret);
          this.caretContainer.appendChild(afterCaretNode);

          this.setAutoCompletionPosition();

          this.showAutoCompletion();
        } else {
          this.hideAutoCompletion();
        }
      }
    });

    this.textarea.addEventListener('keyup', (event) => {
      if (this.isAutoCompletionVisible() && event.key === 'Escape') {
        event.stopImmediatePropagation();
        this.hideAutoCompletion();
      }
    });

    this.textarea.addEventListener('click', this.hideAutoCompletion.bind(this));
    this.textarea.addEventListener('select', this.hideAutoCompletion.bind(this));
    this.textarea.addEventListener('blur', this.hideAutoCompletion.bind(this));

    this.element.appendChild(formulaContainer);

    this.autoCompletionContainer = document.createElement('div');
    this.autoCompletionContainer.classList.add('autoCompletion');

    this.autoCompletionList = document.createElement('ul');
    this.autoCompletionContainer.appendChild(this.autoCompletionList);

    this.autoCompletionList.addEventListener('mousedown', event => {
      if (event.target.tagName === 'LI') {
        this.insertAutoCompletionOption(event.target);
      }
    });

    this.element.appendChild(this.autoCompletionContainer);

    const tagContainer = document.createElement('div');
    tagContainer.classList.add('tags');

    const termTags = document.createElement('ul');
    termTags.classList.add('terms');

    for (let i = 0, n = DEFAULT_TAGS.length; i < n; i++) {
      const tag = DEFAULT_TAGS[i];

      const termTag = document.createElement('li');
      termTag.textContent = tag[0];
      termTag.setAttribute(DATA_ATTRIBUTE_TYPE, tag[1]);
      termTags.appendChild(termTag);
    }

    termTags.addEventListener('click', this.onClickTag.bind(this));

    tagContainer.appendChild(termTags);

    this.featureTags = document.createElement('ul');
    this.featureTags.classList.add('features');
    this.featureTags.addEventListener('click', this.onClickTag.bind(this));
    tagContainer.appendChild(this.featureTags);

    this.element.appendChild(tagContainer);

    const buttonsDiv = document.createElement('div');
    buttonsDiv.classList.add('inline', 'buttons');

    const checkButton = document.createElement('button');
    checkButton.type = 'button';
    checkButton.textContent = t('Check');
    checkButton.addEventListener('click', this.check.bind(this));
    buttonsDiv.appendChild(checkButton);

    const cancelButton = document.createElement('button');
    cancelButton.type = 'button';
    cancelButton.textContent = t('Cancel');
    cancelButton.addEventListener('click', this.hide.bind(this));
    buttonsDiv.appendChild(cancelButton);

    this.okButton = document.createElement('button');
    this.okButton.type = 'submit';
    this.okButton.classList.add(TermEditor.CSS_CLASS_CTA);
    buttonsDiv.appendChild(this.okButton);

    this.element.appendChild(buttonsDiv);
  }

  onClickTag (event) {
    if (event.target.tagName === 'LI') {
      const storedScrollTop = this.textarea.scrollTop;

      let textBeforeCaret;
      let textAfterCaret;

      const textToInsert = this.getTextToInsert(event.target);

      if (this.textarea.selectionStart === 0) {
        textBeforeCaret = textToInsert;
        textAfterCaret = '';
      } else {
        textBeforeCaret = `${this.textarea.value.substring(0, this.textarea.selectionStart)}${textToInsert}`;
        textAfterCaret = this.textarea.value.substring(this.textarea.selectionStart);
      }

      this.textarea.value = `${textBeforeCaret}${textAfterCaret}`;

      this.textarea.focus();
      this.textarea.selectionStart = this.textarea.selectionEnd = event.target.getAttribute(DATA_ATTRIBUTE_TYPE) === TAG_TYPE_TERM ? textBeforeCaret.length - 1 : textBeforeCaret.length;
      this.textarea.scrollTop = storedScrollTop;
    }
  }

  setAutoCompletionIndex (selectedIndex) {
    const lastSelectedListItem = this.autoCompletionList.children[this.selectedAutoCompletionIndex];
    if (lastSelectedListItem) {
      lastSelectedListItem.classList.remove(CSS_CLASS_SELECTED);
    }

    if (selectedIndex < 0) {
      selectedIndex = this.autoCompletionList.childElementCount - 1;
    } else if (selectedIndex >= this.autoCompletionList.childElementCount) {
      selectedIndex = 0;
    }

    this.selectedAutoCompletionIndex = selectedIndex;

    const selectedListItem = this.autoCompletionList.children[this.selectedAutoCompletionIndex];
    selectedListItem.classList.add(CSS_CLASS_SELECTED);
    selectedListItem.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
  }

  insertAutoCompletionOption (listItem) {
    this.hideAutoCompletion();

    const newTextBeforeCaret = this.textBeforeCaret + this.getTextToInsert(listItem);
    this.textarea.value = newTextBeforeCaret + this.textAfterCaret;
    this.textarea.selectionEnd = listItem.getAttribute(DATA_ATTRIBUTE_TYPE) === TAG_TYPE_TERM ? newTextBeforeCaret.length - 1 : newTextBeforeCaret.length;
    this.textarea.focus();
  }

  getTextToInsert (listItem) {
    return listItem.getAttribute(DATA_ATTRIBUTE_TYPE) === TAG_TYPE_FEATURE ? `"${listItem.textContent}"` : listItem.textContent;
  }

  show (featureModel, termContainer = null) {
    this.termContainer = termContainer;

    this.setTitle(termContainer ? t('EditFormula') : t('CreateFormula'));
    this.textarea.value = termContainer ? termContainer.toString({ format: true }) : '';
    this.okButton.textContent = termContainer ? t('Update') : t('Create');

    this.featureModel = featureModel;
    this.termParser = new TermParser(this.featureModel);

    this.autoCompletionOptions = new Map(DEFAULT_TAGS);
    this.featureOptions = new Map();

    HTML.removeChildNodes(this.featureTags);

    for (const feature of Array.from(featureModel.getFeatures().values()).sort()) {
      const distinctFeatureName = `${feature.getDistinctName()}`;

      this.autoCompletionOptions.set(distinctFeatureName, TAG_TYPE_FEATURE);
      this.featureOptions.set(distinctFeatureName, TAG_TYPE_FEATURE);

      const featureTag = document.createElement('li');
      featureTag.textContent = distinctFeatureName;
      featureTag.setAttribute(DATA_ATTRIBUTE_TYPE, TAG_TYPE_FEATURE);
      this.featureTags.appendChild(featureTag);
    }

    this.hideAutoCompletion();

    super.show();

    this.textarea.focus();
    this.textarea.scrollTop = this.textarea.selectionStart = this.textarea.selectionEnd = 0;
  }

  setAutoCompletionPosition () {
    const left = `${this.caret.offsetLeft}px`; // calculating the position before setting style prevents flushing the render tree unnecessarily often
    const top = `${this.caret.offsetTop + this.caret.offsetHeight - this.textarea.parentElement.clientHeight - this.textarea.scrollTop}px`;
    this.autoCompletionList.style.left = left;
    this.autoCompletionList.style.top = top;
  }

  showAutoCompletion () {
    this.autoCompletionList.style.visibility = 'visible';
  }

  hideAutoCompletion () {
    this.autoCompletionList.style.visibility = 'hidden';
  }

  isAutoCompletionVisible () {
    return this.autoCompletionList.style.visibility === 'visible';
  }

  clear () {
    this.textarea.value = '';
    this.textarea.focus();
  }

  check () {
    try {
      this.termParser.parse(this.textarea.value);

      Toast.show(t('FormulaIsValid'), this.getTitle());
    } catch (error) {
      this.showParserError(error);
    }
  }

  onSubmit (event) {
    super.onSubmit(event);

    try {
      const term = this.termParser.build(this.textarea.value);

      if (this.termContainer) {
        this.emit(TermEditor.UPDATE, term, this.featureModel, this.termContainer);
      } else {
        this.emit(TermEditor.CREATE, term, this.featureModel);
      }

      this.hide();
    } catch (error) {
      this.showParserError(error);
    }
  }

  showParserError (error) {
    Toast.showError(this.formatParserError(error.message), this.getTitle(), { preformatted: error.message.toLowerCase().includes('syntax') });
  }

  formatParserError (message) {
    const LINE_BREAK = '\n';

    message = Common.ensureFirstCharIsUpperCase(message);

    if (message.includes(LINE_BREAK)) {
      const lines = message.split(LINE_BREAK).slice(0, 5);

      if (lines.length === 5) {
        const errorIndicatorIndex = lines[3].length;
        const startIndex = Math.max(0, errorIndicatorIndex - Toast.MAXIMAL_IDENTIFIER_LENGTH);
        lines[2] = lines[2].slice(startIndex, errorIndicatorIndex + Toast.MAXIMAL_IDENTIFIER_LENGTH);
        lines[3] = lines[3].slice(startIndex);

        const expectationIndex = lines[4].indexOf('. Instead,');
        lines[4] = lines[4].substring(0, expectationIndex >= 0 ? expectationIndex : lines[4].length);

        message = lines.join(LINE_BREAK);
      }
    }

    return message;
  }
}

TermEditor.CREATE = 'GLENCOE_TERMEDITOR_CREATE';
TermEditor.UPDATE = 'GLENCOE_TERMEDITOR_UPDATE';

module.exports = TermEditor;
