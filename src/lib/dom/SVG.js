exports.createSVG = function (width = 0, height = 0) {
  const svgElement = createSVGGraphicsElement('svg');
  svgElement.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

  svgElement.getWidth = () => { return svgElement.getAttribute('width'); };
  svgElement.getHeight = () => { return svgElement.getAttribute('height'); };
  svgElement.setWidth = value => { svgElement.setAttribute('width', value); };
  svgElement.setHeight = value => { svgElement.setAttribute('height', value); };

  svgElement.setWidth(width);
  svgElement.setHeight(height);

  return svgElement;
};

exports.createGroup = function (title = '') {
  const svgElement = createSVGGraphicsElement('g');

  if (title) {
    const titleElement = createSVGElement('title');
    titleElement.textContent = title;
    svgElement.appendChild(titleElement);
  }

  svgElement.removeChildNodes = () => {
    while (svgElement.hasChildNodes()) {
      svgElement.removeChild(svgElement.firstChild);
    }
  };

  return svgElement;
};

exports.createText = function (textContent = '', x = 0, y = 0) {
  const svgElement = createSVGGraphicsElement('text');

  svgElement.getX = () => { return svgElement.getAttribute('x'); };
  svgElement.setX = value => { svgElement.setAttribute('x', value); };
  svgElement.getY = () => { return svgElement.getAttribute('y'); };
  svgElement.setY = value => { svgElement.setAttribute('y', value); };

  svgElement.getWidth = () => { return svgElement.getAttribute('width'); };
  svgElement.getHeight = () => { return svgElement.getAttribute('height'); };
  svgElement.setWidth = value => { svgElement.setAttribute('width', value); };
  svgElement.setHeight = value => { svgElement.setAttribute('height', value); };

  svgElement.truncate = (maxWidth) => {
    if (svgElement.getBBox().width > maxWidth) {
      truncateText(svgElement, maxWidth);
    }
  };

  if (textContent) {
    svgElement.textContent = textContent;
  }

  svgElement.setX(x);
  svgElement.setY(y);

  return svgElement;
};

function truncateText (svgTextElement, maxWidth) {
  const ELLIPSIS = '…';
  const TOLERANCE = 25;

  let low = 0;
  let high = svgTextElement.textContent.length - 1;
  let mid;

  while (low <= high) {
    mid = Math.floor((low + high) / 2);

    svgTextElement.textContent = svgTextElement.textContent.substring(0, mid - ELLIPSIS.length) + ELLIPSIS;
    const currentWidth = svgTextElement.getBBox().width;

    if (currentWidth > maxWidth) {
      high = mid - 1;
    } else if (currentWidth < maxWidth - TOLERANCE) {
      low = mid + 1;
    } else {
      return;
    }
  }
}

exports.createRect = function (x = 0, y = 0, width = 0, height = 0, borderRadius = 0) {
  const svgElement = createSVGGraphicsElement('rect');

  svgElement.getX = () => { return svgElement.getAttribute('x'); };
  svgElement.setX = value => { svgElement.setAttribute('x', value); };
  svgElement.getY = () => { return svgElement.getAttribute('y'); };
  svgElement.setY = value => { svgElement.setAttribute('y', value); };

  svgElement.getWidth = () => { return svgElement.getAttribute('width'); };
  svgElement.getHeight = () => { return svgElement.getAttribute('height'); };
  svgElement.setWidth = value => { svgElement.setAttribute('width', value); };
  svgElement.setHeight = value => { svgElement.setAttribute('height', value); };

  svgElement.getBorderRadius = () => svgElement.getAttribute('rx');
  svgElement.setBorderRadius = value => {
    svgElement.setAttribute('rx', value);
    svgElement.setAttribute('ry', value);
  };

  svgElement.setX(x);
  svgElement.setY(y);

  svgElement.setWidth(width);
  svgElement.setHeight(height);

  svgElement.setBorderRadius(borderRadius);

  return svgElement;
};

exports.createTriangle = function (x1 = 0, y1 = 0, x2 = 0, y2 = 0, x3 = 0, y3 = 0) {
  const svgElement = createSVGGraphicsElement('polygon');

  svgElement.setPoints = (x1, y1, x2, y2, x3, y3) => { svgElement.setAttribute('points', `${x1},${y1} ${x2},${y2} ${x3},${y3}`); };

  svgElement.setPoints(x1, y1, x2, y2, x3, y3);

  return svgElement;
};

exports.createCircle = function (cx = 0, cy = 0, radius = 0) {
  const svgElement = createSVGGraphicsElement('circle');

  svgElement.getCX = () => svgElement.getAttribute('cx');
  svgElement.setCX = value => { svgElement.setAttribute('cx', value); };
  svgElement.getCY = () => svgElement.getAttribute('cy');
  svgElement.setCY = value => { svgElement.setAttribute('cy', value); };

  svgElement.getRadius = () => svgElement.getAttribute('r');
  svgElement.setRadius = value => { svgElement.setAttribute('r', value); };

  svgElement.setCX(cx);
  svgElement.setCY(cy);

  svgElement.setRadius(radius);

  return svgElement;
};

exports.createCircleSector = function (x = 0, y = 0, radius = 0, angle = 0, offset = 0) {
  const QUARTER_CIRCLE = Math.PI / 2;
  const TWELFTH_CIRCLE = Math.PI / 6;

  const svgElement = createSVGGraphicsElement('path');

  // approximate circle sector using Bezier curves
  angle = Math.min(angle, Math.PI * 2);

  const startX1 = radius * (Math.cos(angle));
  const startY1 = radius * (Math.sin(angle));
  const rotation = (Math.PI * 2) - angle;
  const startX = (Math.cos(rotation) * startX1) - (Math.sin(rotation) * startY1);
  const startY = (Math.sin(rotation) * startX1) + (Math.cos(rotation) * startY1);
  let anchorX;
  let anchorY;
  let controlX;
  let controlY;
  let a = Math.tan(Math.PI / 12);

  const sectorPartCount = Math.floor(angle / TWELFTH_CIRCLE);

  const chord = `M0,0 L${startX},${startY}`;

  let arc = '';
  for (let i = 0; i < sectorPartCount; i++) {
    anchorX = radius * Math.cos((i + 1) * TWELFTH_CIRCLE);
    anchorY = radius * Math.sin((i + 1) * TWELFTH_CIRCLE);
    controlX = anchorX + (radius * a * Math.cos(((i + 1) * TWELFTH_CIRCLE) - QUARTER_CIRCLE));
    controlY = anchorY + (radius * a * Math.sin(((i + 1) * TWELFTH_CIRCLE) - QUARTER_CIRCLE));
    arc += `Q${controlX},${controlY} ${anchorX},${anchorY} `;
  }

  // residual sector part
  const residualAngle = angle - (sectorPartCount * TWELFTH_CIRCLE);
  if (residualAngle > 0) {
    a = Math.tan(residualAngle / 2);
    anchorX = radius * Math.cos((sectorPartCount * TWELFTH_CIRCLE) + residualAngle);
    anchorY = radius * Math.sin((sectorPartCount * TWELFTH_CIRCLE) + residualAngle);
    controlX = anchorX + (radius * a * Math.cos((sectorPartCount * TWELFTH_CIRCLE) + residualAngle - QUARTER_CIRCLE));
    controlY = anchorY + (radius * a * Math.sin((sectorPartCount * TWELFTH_CIRCLE) + residualAngle - QUARTER_CIRCLE));

    arc += `Q${controlX},${controlY} ${anchorX},${anchorY}`;
  }

  svgElement.setAttribute('d', chord + arc);
  svgElement.setAttribute('transform', `translate(${x},${y}) rotate(${(offset * 180 / Math.PI) + 90})`);

  return svgElement;
};

exports.createLine = function (x1 = 0, y1 = 0, x2 = 0, y2 = 0) {
  const svgElement = createSVGGraphicsElement('line');

  svgElement.getX1 = () => svgElement.getAttribute('x1');
  svgElement.setX1 = value => { svgElement.setAttribute('x1', value); };
  svgElement.getY1 = () => svgElement.getAttribute('y1');
  svgElement.setY1 = value => { svgElement.setAttribute('y1', value); };
  svgElement.getX2 = () => svgElement.getAttribute('x2');
  svgElement.setX2 = value => { svgElement.setAttribute('x2', value); };
  svgElement.getY2 = () => svgElement.getAttribute('y2');
  svgElement.setY2 = value => { svgElement.setAttribute('y2', value); };

  svgElement.setX1(x1);
  svgElement.setY1(y1);
  svgElement.setX2(x2);
  svgElement.setY2(y2);

  return svgElement;
};

exports.createPolyline = function (...points) {
  const svgElement = createSVGGraphicsElement('polyline');

  svgElement.setAttribute('points', points.map(point => `${point.getX()},${point.getY()}`).join(' '));

  return svgElement;
};

exports.createQuadraticCurve = function (startX = 0, startY = 0, controlX = 0, controlY = 0, endX = 0, endY = 0) {
  const svgElement = createSVGGraphicsElement('path');

  svgElement.setAttribute('d', `M${startX},${startY} Q${controlX},${controlY} ${endX},${endY}`);

  return svgElement;
};

exports.createCubicCurve = function (startX = 0, startY = 0, controlStartX = 0, controlStartY = 0, controlEndX = 0, controlEndY = 0, endX = 0, endY = 0) {
  const svgElement = createSVGGraphicsElement('path');

  svgElement.setAttribute('d', `M${startX},${startY} C${controlStartX},${controlStartY} ${controlEndX},${controlEndY} ${endX},${endY}`);

  return svgElement;
};

exports.GOLDEN_RATIO = 0.618;

function createSVGGraphicsElement (name) {
  const svgElement = createSVGElement(name);

  svgElement.getRenderedWidth = () => { return getRenderedWidth(svgElement); };
  svgElement.getRenderedHeight = () => { return getRenderedHeight(svgElement); };

  return svgElement;
}

function createSVGElement (name) {
  const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

  const svgElement = document.createElementNS(SVG_NAMESPACE, name);

  svgElement.show = () => { show(svgElement); };
  svgElement.hide = () => { hide(svgElement); };
  svgElement.setClass = cssClass => { setClass(svgElement, cssClass); };

  return svgElement;
}

function show (svgElement) {
  svgElement.style.display = 'initial';
}

function hide (svgElement) {
  svgElement.style.display = 'none';
}

function setClass (svgElement, cssClass) {
  svgElement.setAttribute('class', cssClass);
}

function getRenderedWidth (svgElement) {
  let width = 0;

  try {
    width = svgElement.getBBox().width;
  } catch (error) {
    // intentionally left blank
  }

  return width;
}

function getRenderedHeight (svgElement) {
  let height = 0;

  try {
    height = svgElement.getBBox().height;
  } catch (error) {
    // intentionally left blank
  }

  return height;
}
