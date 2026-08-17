const Component = require('../Component');
const Icon = require('../Icon');
const t = require('./ChatI18N');

const STORAGE_KEY = 'GLENCOE_CHAT_LAUNCHER_POSITION';
const DRAG_THRESHOLD = 5;
const DEFAULT_MARGIN = 24;

// Floating entry point for the chat. It is draggable and stores its last screen position.
class ChatLauncher extends Component {
  constructor (iconId = 'chat', hint = null) {
    super('button');

    this.dragging = false;
    this.wasDragged = false;
    this.pointerId = null;

    this.element.type = 'button';
    this.element.title = hint || t('Chat');
    this.element.classList.add('chatLauncher', 'iconButton');

    this.buildChildren();
    this.setIconId(iconId);
    this.restorePosition();
    this.setupEvents();
  }

  buildChildren () {
    super.buildChildren();

    this.icon = new Icon();
    this.element.appendChild(this.icon.getElement());
  }

  getIconId () {
    return this.icon.getId();
  }

  setIconId (iconId) {
    this.icon.setId(iconId);
  }

  setupEvents () {
    this.element.addEventListener('pointerdown', this.onPointerDown.bind(this));
    this.element.addEventListener('pointermove', this.onPointerMove.bind(this));
    this.element.addEventListener('pointerup', this.onPointerUp.bind(this));
    this.element.addEventListener('pointercancel', this.onPointerCancel.bind(this));
    this.element.addEventListener('click', this.onClick.bind(this));
  }

  onPointerDown (event) {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }

    const box = this.element.getBoundingClientRect();

    this.dragging = true;
    this.wasDragged = false;
    this.pointerId = event.pointerId;
    this.startX = event.clientX;
    this.startY = event.clientY;
    this.startLeft = box.left;
    this.startTop = box.top;

    this.element.setPointerCapture(event.pointerId);
    this.element.classList.add('dragging');
  }

  onPointerMove (event) {
    if (!this.dragging || event.pointerId !== this.pointerId) {
      return;
    }

    const deltaX = event.clientX - this.startX;
    const deltaY = event.clientY - this.startY;

    if (Math.abs(deltaX) > DRAG_THRESHOLD || Math.abs(deltaY) > DRAG_THRESHOLD) {
      this.wasDragged = true;
    }

    // Only move after a small threshold so normal clicks do not accidentally drag the icon.
    if (this.wasDragged) {
      this.setPosition(this.startLeft + deltaX, this.startTop + deltaY);
    }
  }

  onPointerUp (event) {
    if (!this.dragging || event.pointerId !== this.pointerId) {
      return;
    }

    this.stopDragging(event.pointerId);

    if (this.wasDragged) {
      this.savePosition();
    }
  }

  onPointerCancel (event) {
    if (event.pointerId === this.pointerId) {
      this.stopDragging(event.pointerId);
    }
  }

  onClick (event) {
    if (this.wasDragged) {
      event.preventDefault();
      event.stopPropagation();
      this.wasDragged = false;
      return;
    }

    this.emit(ChatLauncher.CLICK);
  }

  stopDragging (pointerId) {
    this.dragging = false;
    this.pointerId = null;
    this.element.classList.remove('dragging');

    if (this.element.hasPointerCapture(pointerId)) {
      this.element.releasePointerCapture(pointerId);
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

    if (position && this.isValidPosition(position)) {
      this.element.style.left = `${position.left}px`;
      this.element.style.top = `${position.top}px`;
      return;
    }

    this.element.style.right = `${DEFAULT_MARGIN}px`;
    this.element.style.bottom = `${DEFAULT_MARGIN}px`;
  }

  isValidPosition (position) {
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

  show () {
    this.element.classList.remove('hidden');
  }

  hide () {
    this.element.classList.add('hidden');
  }
}

ChatLauncher.CLICK = 'GLENCOE_CHATLAUNCHER_CLICK';

module.exports = ChatLauncher;
