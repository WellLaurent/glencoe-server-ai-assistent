const Component = require('../Component');
const IconButton = require('../IconButton');
const t = require('./ChatI18N');

// Small view component for one message. Streaming updates reuse the same DOM node.
class ChatMessage extends Component {
  constructor (role, content, label) {
    super('article');

    this.role = role;
    this.content = content;
    this.label = label;

    this.element.classList.add('chatWindowMessage', role);
    this.buildChildren();
  }

  buildChildren () {
    super.buildChildren();

    const header = document.createElement('div');
    header.classList.add('chatWindowMessageHeader');
    this.element.appendChild(header);

    const label = document.createElement('h2');
    label.textContent = this.label;
    header.appendChild(label);

    this.copyButton = new IconButton('content_copy', t('Copy'));
    this.copyButton.getElement().classList.add('chatWindowMessageCopy');
    this.copyButton.on(IconButton.CLICK, () => {
      this.copyToClipboard();
    });
    header.appendChild(this.copyButton.getElement());

    const text = document.createElement('p');
    this.text = text;
    this.setContent(this.content);
    this.element.appendChild(this.text);

    this.meta = document.createElement('div');
    this.meta.classList.add('chatWindowMessageMeta', 'hidden');
    this.element.appendChild(this.meta);
  }

  setContent (content) {
    this.content = content;
    this.text.textContent = this.content;
  }

  appendContent (content) {
    // The server streams partial chunks, so append instead of replacing the full answer.
    this.setContent(this.content + content);
  }

  setLoading (value) {
    this.element.classList.toggle('loading', value);
  }

  setMeta (content) {
    this.meta.textContent = content || '';
    this.meta.classList.toggle('hidden', !content);
  }

  async copyToClipboard () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(this.content);
      return;
    }

    this.copyWithFallback();
  }

  copyWithFallback () {
    const textarea = document.createElement('textarea');
    textarea.value = this.content;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
}

module.exports = ChatMessage;
