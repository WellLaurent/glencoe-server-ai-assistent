const glencoe = require('../../../../lib/glencoe-lib');
const Common = glencoe.Common;
const Conjecture = glencoe.Conjecture;
const Constraint = glencoe.Constraint;
const ConstraintType = glencoe.ConstraintType;
const Event = glencoe.Event;
const FeatureModel = glencoe.FeatureModel;

const Component = require('../Component');
const Constants = require('../Constants');
const Detector = require('../../common/Detector');
const FeatureContextMenu = require('./editor/FeatureContextMenu');
const FeatureModelPropertiesForm = require('./editor/FeatureModelPropertiesForm');
const FeaturePropertiesForm = require('./editor/FeaturePropertiesForm');
const IconButton = require('../IconButton');
const Overlay = require('../overlays/Overlay');
const SimpleConstraintPropertiesForm = require('./editor/SimpleConstraintPropertiesForm');
const TabBar = require('./tabbar/TabBar');
const TermEditor = require('./editor/TermEditor');
const Visualization = require('./Visualization');

class VisualizationGroup extends Component {
  constructor () {
    super(null, '#visualizationGroup');

    this.buildChildren();

    Event.on('feature.edit', feature => {
      this.showEditFeatureForm(feature);
    });

    Event.on('constraint.simple.create', () => {
      this.showCreateConstraintForm(this.getVisualization().getModel(), ConstraintType.EXCLUSION);
    });

    Event.on('constraint.advanced.create', () => {
      this.showCreateConstraintForm(this.getVisualization().getModel(), ConstraintType.ADVANCED);
    });

    Event.on('constraint.edit', constraint => {
      this.showEditConstraintForm(this.getVisualization().getModel(), constraint);
    });

    Event.on('conjecture.create', () => {
      this.showCreateConjectureForm(this.getVisualization().getModel());
    });

    Event.on('conjecture.edit', conjecture => {
      this.showEditConjectureForm(this.getVisualization().getModel(), conjecture);
    });

    const updateUndoRedoButtons = this.updateUndoRedoButtons.bind(this);
    Event.on('featuremodel.selected', updateUndoRedoButtons);
    Event.on('configuration.selected', updateUndoRedoButtons);
    Event.on(FeatureModel.MODIFIED, updateUndoRedoButtons);
  }

  buildChildren () {
    super.buildChildren();

    this.tabBar = new TabBar();

    this.tabBar.setCustomButtons([
      this.undoButton = new IconButton('undo', t('Undo')).on(IconButton.CLICK, () => {
        const currentModel = this.getVisualization().getModel();
        if (currentModel) {
          currentModel.undo();
        }
      }),
      this.redoButton = new IconButton('redo', t('Redo')).on(IconButton.CLICK, () => {
        const currentModel = this.getVisualization().getModel();
        if (currentModel) {
          currentModel.redo();
        }
      })
    ]);

    this.element.appendChild(this.tabBar.getElement());

    this.visualization = new Visualization();
    this.element.appendChild(this.visualization.getElement());

    new FeatureContextMenu(this); // eslint-disable-line no-new

    this.featureModelPropertiesForm = new FeatureModelPropertiesForm(this.element);
    this.featurePropertiesForm = new FeaturePropertiesForm(this.element);
    this.constraintPropertiesForm = new SimpleConstraintPropertiesForm(this.element);

    this.advancedConstraintEditor = new TermEditor('advancedConstraintEditor');
    this.advancedConstraintEditor.on(TermEditor.CREATE, (term, featureModel) => {
      featureModel.addConstraint(new Constraint(Common.generateUniqueID(), term));
    });
    this.advancedConstraintEditor.on(TermEditor.UPDATE, (term, featureModel, constraint) => {
      featureModel.updateConstraint(constraint, term);
    });

    this.conjectureEditor = new TermEditor('conjectureEditor');
    this.conjectureEditor.on(TermEditor.CREATE, (term, featureModel) => {
      featureModel.addConjecture(new Conjecture(Common.generateUniqueID(), term));
    });
    this.conjectureEditor.on(TermEditor.UPDATE, (term, featureModel, conjecture) => {
      featureModel.updateConjecture(conjecture, term);
    });

    this.tabBar.on(TabBar.CREATE_NEW_FEATURE_MODEL, this.showCreateFeatureModelForm.bind(this));

    this.tabBar.on(TabBar.TAB_CHANGED, featureModel => {
      Overlay.hideAll(false);

      this.visualization.setModel(featureModel);

      Event.emit('featuremodel.selected', featureModel);
    });

    this.tabBar.on(TabBar.TAB_CLOSED, (featureModel, showToast) => {
      this.visualization.deleteState(featureModel);

      Event.emit('featuremodel.closed', featureModel, showToast);
    });

    this.tabBar.on(TabBar.FIT_TO_WINDOW, () => { this.visualization.zoomToFit(); });
    this.tabBar.on(TabBar.TOGGLE_FULLSCREEN, this.toggleFullscreen.bind(this));

    document.addEventListener('fullscreenchange', () => { this.visualization.zoomToFit(); });
  }

  updateUndoRedoButtons () {
    const currentModel = this.getVisualization().getModel();
    this.undoButton.setDisabled(!(currentModel && currentModel.canUndo()));
    this.redoButton.setDisabled(!(currentModel && currentModel.canRedo()));
  }

  toggleFullscreen () {
    if (!this.isFullscreen()) {
      this.enterFullscreen();
    } else {
      this.exitFullscreen();
    }
  }

  isFullscreen () {
    return document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement;
  }

  enterFullscreen () {
    if (!Detector.supportsFullscreen()) {
      return;
    }

    if (document.body.requestFullscreen) {
      document.body.requestFullscreen();
    } else if (document.body.webkitRequestFullscreen) {
      document.body.webkitRequestFullscreen();
    } else if (document.body.mozRequestFullScreen) {
      document.body.mozRequestFullScreen();
    } else if (document.body.msRequestFullscreen) {
      document.body.msRequestFullscreen();
    }
  }

  exitFullscreen () {
    if (!Detector.supportsFullscreen()) {
      return;
    }

    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    } else if (document.mozCancelFullScreen) {
      document.mozCancelFullScreen();
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen();
    }
  }

  createOrChangeTab (featureModel, switchToCreatedTab = true) {
    if (!(featureModel instanceof FeatureModel)) {
      throw new TypeError("Argument 'featureModel' must be of type 'FeatureModel'");
    }

    let tabIndex = this.tabBar.getIndexOf(featureModel);
    if (tabIndex > -1) {
      this.tabBar.setSelectedIndex(tabIndex);
    } else {
      tabIndex = this.tabBar.addItem(featureModel);
      if (switchToCreatedTab) {
        this.tabBar.setSelectedIndex(tabIndex);
      }
    }

    const selectedModel = this.tabBar.getSelectedItem();
    if (this.visualization.getModel() !== selectedModel) {
      this.visualization.setModel(selectedModel);
    }
  }

  selectPreviousTab () {
    this.tabBar.selectPrevious();
  }

  selectNextTab () {
    this.tabBar.selectNext();
  }

  closeTab (featureModel) {
    this.tabBar.removeItem(featureModel);
  }

  showCreateFeatureModelForm () {
    const visualizationBox = this.visualization.getElement().getBoundingClientRect();
    this.featureModelPropertiesForm.show(visualizationBox.left + Constants.VISUALIZATION_PADDING, visualizationBox.top + Constants.VISUALIZATION_PADDING);
  }

  showCreateFeatureForm (feature, x = null, y = null) {
    this.featurePropertiesForm.show(feature, true, x, y);
  }

  showEditFeatureForm (feature, x = null, y = null) {
    this.featurePropertiesForm.show(feature, false, x, y);
  }

  showCreateConstraintForm (featureModel, constraintType, leftFeature = null, rightFeature = null, x = null, y = null) {
    if (constraintType === ConstraintType.ADVANCED) {
      this.advancedConstraintEditor.show(featureModel, null);
    } else {
      this.constraintPropertiesForm.show(featureModel, null, constraintType, leftFeature, rightFeature, x, y);
    }
  }

  showEditConstraintForm (featureModel, constraint, x = null, y = null) {
    if (constraint.getType() === ConstraintType.ADVANCED) {
      this.advancedConstraintEditor.show(featureModel, constraint);
    } else {
      this.constraintPropertiesForm.show(featureModel, constraint, null, null, null, x, y);
    }
  }

  showCreateConjectureForm (featureModel, x = null, y = null) {
    this.conjectureEditor.show(featureModel, null, x, y);
  }

  showEditConjectureForm (featureModel, conjecture, x = null, y = null) {
    this.conjectureEditor.show(featureModel, conjecture, x, y);
  }

  getVisualization () {
    return this.visualization;
  }
}

module.exports = VisualizationGroup;
