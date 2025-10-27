exports.removeChildNodes = function (node) {
  if (node) {
    while (node.hasChildNodes()) {
      try {
        node.removeChild(node.firstChild);
      } catch {
        // intentionally left blank
      }
    }
  }
};

exports.createH1 = function (textContent = '') {
  const h1 = document.createElement('h1');
  h1.textContent = textContent;
  return h1;
};

exports.createH2 = function (textContent = '') {
  const h2 = document.createElement('h2');
  h2.textContent = textContent;
  return h2;
};

exports.show = function (element) {
  if (element) {
    element.style.display = null;
  }
};

exports.hide = function (element) {
  if (element) {
    element.style.display = 'none';
  }
};

exports.setPosition = function (element, x, y) {
  if (element) {
    element.style.left = `${x}px`;
    element.style.top = `${y}px`;
  }
};

exports.getX = function (element) {
  return Number.parseInt(element.style.left);
};

exports.getY = function (element) {
  return Number.parseInt(element.style.top);
};

exports.setCursor = function (element, cursor = 'default') {
  if (element) {
    element.style.cursor = cursor;
  }
};

exports.scale = function (element, factor) {
  if (element) {
    element.style.transform = `scale(${factor})`;
  }
};

exports.markCenter = function (element) {
  const mark = document.createElement('div');

  mark.style.width = mark.style.height = '6px';
  mark.style.borderRadius = '3px';
  mark.style.backgroundColor = 'red';
  mark.style.zIndex = '9999';
  mark.style.position = 'absolute';
  mark.style.left = mark.style.right = mark.style.top = mark.style.bottom = '0';
  mark.style.margin = 'auto';

  element.appendChild(mark);
};
