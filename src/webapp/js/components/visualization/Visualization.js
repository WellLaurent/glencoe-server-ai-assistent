const glencoe = require('../../../../lib/glencoe-lib');
const Configuration = glencoe.Configuration;
const ConstraintDisplay = glencoe.ConstraintDisplay;
const CSSClass = glencoe.CSSClass;
const Event = glencoe.Event;
const FeatureModel = glencoe.FeatureModel;
const HTML = glencoe.HTML;
const Point = glencoe.Point;
const View = glencoe.View;
const ViewState = glencoe.ViewState;

const Component = require('../Component');
const Constants = require('../Constants');
const Detector = require('../../common/Detector');
const GesturePinchHandler = require('./inputhandler/GesturePinchHandler');
const GestureTapHandler = require('./inputhandler/GestureTapHandler');
const MouseClickHandler = require('./inputhandler/MouseClickHandler');
const MouseWheelHandler = require('./inputhandler/MouseWheelHandler');
const PositionStorage = require('./storage/PositionStorage');
const SolverProxy = require('../../communication/SolverProxy');
const ZoomFactorStorage = require('./storage/ZoomFactorStorage');

const ZOOM_FACTOR_DEFAULT = 1.0;
const ZOOM_FACTOR_MINIMUM = 0.10;
const ZOOM_STEP = 0.05;

class Visualization extends Component {
  constructor () {
    super();

    this.element.classList.add('visualization');

    this.model = null;
    this.view = null;
    this.constraintDisplay = ConstraintDisplay.NONE;

    this.viewStates = new Map();
    this.viewState = new ViewState();

    this.searchText = '';
    this.foundFeatures = [];
    this.foundFeatureToCenter = -1;

    this.setupZoom();
    this.setupDrag();

    Event.on(FeatureModel.MODIFIED, featureModel => {
      if (featureModel === this.getModel()) {
        this.update();
      }
    });

    Event.on('features.selected', features => {
      this.highlight(features);
    });

    Event.on('feature.center', feature => {
      this.center(feature);
    });

    Event.on('configuration.selected', configuration => {
      this.setConfiguration(configuration);
    });

    this.waitingForConfig = false;
    SolverProxy.on(SolverProxy.CONFIGURATION_REQUEST, () => { this.waitingForConfig = true; });
    SolverProxy.on(SolverProxy.CONFIGURATION_ERROR, () => { this.waitingForConfig = false; });
    SolverProxy.on(SolverProxy.CONFIGURATION_SUCCESS, () => { this.waitingForConfig = false; });
  }

  setupZoom () {
    this.depthZoom = -1;

    this.zoomFactors = new ZoomFactorStorage();
    this.zoomFactor = ZOOM_FACTOR_DEFAULT;

    this.originalViewSizes = new PositionStorage();

    if (Detector.isMobileDevice()) {
      new GesturePinchHandler(this); // eslint-disable-line no-new
    } else {
      new MouseWheelHandler(this); // eslint-disable-line no-new
    }
  }

  zoomInDepth () {
    if (this.model && this.view) {
      let maxDepth = 0;

      for (const feature of this.model.getFeatures().values()) {
        if (!this.viewState.getFoldedAncestor(feature)) {
          maxDepth = Math.max(maxDepth, feature.getDepth());
        }
      }

      for (const feature of this.model.getFeatures().values()) {
        if (feature.getDepth() === maxDepth - 1 && !this.viewState.isFolded(feature)) {
          this.viewState.toggleFolding(feature);
        }
      }

      this.update();
    }
  }

  zoomOutDepth () {
    if (this.model && this.view) {
      let minDepth = this.model.getHeight();

      const foldedFeatures = this.viewState.getFoldedFeatures();
      for (const foldedFeature of foldedFeatures) {
        minDepth = Math.min(minDepth, foldedFeature.getDepth());
      }

      const featuresToToggle = new Set();
      for (const feature of foldedFeatures) {
        if (feature.getDepth() === minDepth) {
          featuresToToggle.add(feature);
        }
      }

      for (const feature of featuresToToggle) {
        this.viewState.toggleFolding(feature);
      }

      this.update();
    }
  }

  zoomInScale () {
    this.setScaleZoomFactor(this.zoomFactor + ZOOM_STEP);
  }

  zoomOutScale () {
    this.setScaleZoomFactor(this.zoomFactor - ZOOM_STEP);
  }

  zoomToFit () {
    if (this.model && this.view) {
      this.setDefaultViewPosition();

      const visualizationSize = this.element.getBoundingClientRect();
      const targetWidth = visualizationSize.width - Constants.VISUALIZATION_PADDING;
      const targetHeight = visualizationSize.height - Constants.VISUALIZATION_PADDING;

      const originalViewSize = this.originalViewSizes.restore(this.model, this.view);

      const horizontalZoomFactor = targetWidth / originalViewSize.getX();
      const verticalZoomFactor = targetHeight / originalViewSize.getY();
      const zoomFactor = Math.min(horizontalZoomFactor, verticalZoomFactor);

      this.setScaleZoomFactor(zoomFactor, true);
    }
  }

  getScaleZoomFactor () {
    return this.zoomFactor;
  }

  setScaleZoomFactor (factor, ignoreMinimum = false) {
    if (this.model && this.view) {
      this.zoomFactor = Math.max(factor, ignoreMinimum ? 0 : ZOOM_FACTOR_MINIMUM);
      this.zoomFactors.store(this.model, this.view, this.zoomFactor);

      HTML.scale(this.view.getElement(), this.zoomFactor);
    }
  }

  resetScaleZoomFactor () {
    if (this.view) {
      this.zoomFactor = ZOOM_FACTOR_DEFAULT;
      HTML.scale(this.view.getElement(), this.zoomFactor);
    }
  }

  setupDrag () {
    this.positionStorage = new PositionStorage();

    this.resetDrag();

    if (Detector.isMobileDevice()) {
      new GestureTapHandler(this); // eslint-disable-line no-new
    } else {
      new MouseClickHandler(this); // eslint-disable-line no-new
    }
  }

  resetDrag () {
    if (!this.dragOffset) {
      this.dragOffset = new Point();
    }

    this.dragOffset.setX(0);
    this.dragOffset.setY(0);

    this.dragging = false;
  }

  startDrag (pointerX, pointerY) {
    if (this.view) {
      this.dragOffset.setX(pointerX - HTML.getX(this.view.getElement()));
      this.dragOffset.setY(pointerY - HTML.getY(this.view.getElement()));

      this.dragging = true;
    }
  }

  doDrag (pointerX, pointerY) {
    if (this.dragging) {
      HTML.setCursor(this.view.getElement(), 'move');
      HTML.setPosition(this.view.getElement(), pointerX - this.dragOffset.getX(), pointerY - this.dragOffset.getY());
    }
  }

  endDrag () {
    if (this.dragging) {
      HTML.setCursor(this.view.getElement(), 'default');
      this.storeViewPosition();
    }

    this.resetDrag();
  }

  getFeature (element) {
    const featureElement = element.closest(`.${CSSClass.NODE}`);
    const featureId = featureElement && featureElement.id;
    return featureId && this.model.getFeature(featureId);
  }

  toggleFolding (feature) {
    this.viewState.toggleFolding(feature);
    this.update();
  }

  search (searchText) {
    if (searchText && searchText === this.searchText) {
      this.foundFeatureToCenter = (this.foundFeatureToCenter + 1) % this.foundFeatures.length;
    } else {
      this.searchText = searchText;
      this.foundFeatures = searchText ? Array.from(this.model.getFeatures().values()).filter(feature => feature.getName().toLowerCase().includes(this.searchText.toLowerCase())) : [];
      this.foundFeatureToCenter = this.foundFeatures.length > 0 ? 0 : -1;
    }

    this.highlight();

    if (this.foundFeatureToCenter !== -1) {
      this.center(this.foundFeatures[this.foundFeatureToCenter]);
    }
  }

  highlight (features = null) {
    if (!features) {
      this.viewState.resetHighlighting();
      features = [];
    }

    if (this.model && this.foundFeatures.length > 0) {
      features.push(...this.foundFeatures);
    }

    for (const feature of features) {
      this.viewState.highlight(this.viewState.getFoldedAncestor(feature) || feature);
    }

    if (this.view) {
      this.view.highlight();
    }
  }

  center (feature) {
    if (this.model && this.view) {
      if (!this.model.containsFeature(feature)) {
        throw new Error("Argument 'feature' must be a part of the feature model");
      }

      this.viewState.unfold(feature);
      this.update();
      this.highlight([feature]);

      const centerX = this.element.clientWidth / 2;
      const centerY = this.element.clientHeight / 2;

      const view = this.view.getElement().firstElementChild;
      const featureNodeCenter = this.view.getCenter(feature);
      const featureNodePercentX = featureNodeCenter.getX() / view.clientWidth;
      const featureNodePercentY = featureNodeCenter.getY() / view.clientHeight;

      const viewBoundingBox = this.view.getElement().getBoundingClientRect();
      const translateX = featureNodePercentX * viewBoundingBox.width;
      const translateY = featureNodePercentY * viewBoundingBox.height;

      this.setViewPosition(centerX - translateX, centerY - translateY);
    }
  }

  deleteState (featureModel) {
    this.viewStates.delete(featureModel.getId());
  }

  getModel () {
    return this.model;
  }

  setModel (value, update = true) {
    if (value && !(value instanceof FeatureModel)) {
      throw new TypeError("Argument 'value' must be of type 'FeatureModel'");
    }

    if (value && value === this.model) {
      this.setDefaultViewPosition();
      return;
    }

    if (value !== this.model) {
      this.model = value;

      if (this.model) {
        if (!this.viewStates.has(this.model.getId())) {
          this.viewStates.set(this.model.getId(), new ViewState());
        }
        this.viewState = this.viewStates.get(this.model.getId());

        if (value && this.depthZoom === -1) {
          this.depthZoom = value.getHeight();
        }
      }

      this.viewState.setConfiguration(null);

      if (update) {
        this.update();
      }
    }
  }

  getConfiguration () {
    return this.viewState.getConfiguration();
  }

  setConfiguration (value, update = true) {
    if (value && !(value instanceof Configuration)) {
      throw new TypeError("Argument 'value' must be of type 'Configuration'");
    }

    if (value !== this.viewState.getConfiguration()) {
      this.viewState.setConfiguration(value);

      if (update) {
        this.update();
      }
    }
  }

  editConfiguration (feature, decision) {
    if (this.getConfiguration() && !this.waitingForConfig) {
      try {
        this.getConfiguration().setUserDecision(feature, decision);
      } catch (error) {
        // intentionally left blank
      }
    }
  }

  getView () {
    return this.view;
  }

  setView (value, update = true) {
    if (value && !(value instanceof View)) {
      throw new TypeError("Argument 'value' must be of type 'View'");
    }

    if (value !== this.view) {
      this.view = value;

      if (update) {
        this.update();
      }
    }
  }

  getConstraintDisplay () {
    return this.constraintDisplay;
  }

  setConstraintDisplay (value, update = true) {
    if (!Object.values(ConstraintDisplay).includes(value)) {
      throw new TypeError("Argument 'value' must be of type 'ConstraintDisplay'");
    }

    if (value !== this.constraintDisplay) {
      this.constraintDisplay = value;

      if (update) {
        this.update();
      }
    }
  }

  buildChildren () {
    super.buildChildren();

    if (this.model && this.view) {
      this.renderView();

      this.resetScaleZoomFactor();
      this.originalViewSizes.store(this.model, this.view, this.view.getWidth(), this.view.getHeight());

      if (this.positionStorage.isStored(this.model, this.view)) {
        this.restoreViewPosition();
      } else {
        this.setDefaultViewPosition();
      }

      this.setScaleZoomFactor(this.zoomFactors.restore(this.model, this.view, ZOOM_FACTOR_DEFAULT));

      this.highlight();
    }
  }

  renderView () {
    this.element.appendChild(this.view.getElement());

    this.view.render(this.model, this.constraintDisplay, this.viewState);
  }

  storeViewPosition () {
    if (this.model && this.view) {
      this.positionStorage.store(this.model, this.view, HTML.getX(this.view.getElement()), HTML.getY(this.view.getElement()));
    }
  }

  restoreViewPosition () {
    if (this.model && this.view) {
      const storedPosition = this.positionStorage.restore(this.model, this.view);
      this.setViewPosition(storedPosition.getX(), storedPosition.getY(), false);
    }
  }

  setDefaultViewPosition () {
    this.setViewPosition(0, 0);
  }

  setViewPosition (x, y, store = true) {
    if (this.view) {
      HTML.setPosition(this.view.getElement(), x, y);

      if (store) {
        this.storeViewPosition();
      }
    }
  }
}

module.exports = Visualization;
