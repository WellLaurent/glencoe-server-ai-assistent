class Point {
  constructor (x = 0, y = 0) {
    this.setX(x);
    this.setY(y);
  }

  getX () {
    return this.x;
  }

  setX (value) {
    if (typeof value !== 'number') {
      throw new TypeError("Argument 'value' must be of type 'number'");
    }
    this.x = value;
  }

  getY () {
    return this.y;
  }

  setY (value) {
    if (typeof value !== 'number') {
      throw new TypeError("Argument 'value' must be of type 'number'");
    }
    this.y = value;
  }
}

module.exports = Point;
