const BigNumber = require('bignumber.js');
const domToImage = require('dom-to-image');
const Mousetrap = require('mousetrap');
const Polyglot = require('node-polyglot');
const PrettyData = require('pretty-data').pd;

const glencoe = require('../../lib/glencoe-lib');
const Analysis = glencoe.Analysis;
const Common = glencoe.Common;
const Configuration = glencoe.Configuration;
const ConfigurationMode = glencoe.ConfigurationMode;
const Event = glencoe.Event;
const FeatureModel = glencoe.FeatureModel;
const FeatureNode = glencoe.FeatureNode;
const ModificationType = glencoe.ModificationType;
const View = glencoe.View;

const AccountButton = require('./components/header/account/AccountButton');
const AccountProxy = require('./communication/AccountProxy');
const AnalysisComboBox = require('./components/header/analysis/AnalysisComboBox');
const AnalysisQueue = require('./common/AnalysisQueue');
const AtomicSetsTab = require('./components/sidebars/right/AtomicSetsTab');
const ConfigurationTab = require('./components/sidebars/right/ConfigurationTab');
const ConjecturesTab = require('./components/sidebars/right/ConjecturesTab');
const ConstraintDisplayComboBox = require('./components/header/view/ConstraintDisplayComboBox');
const ConstraintsTab = require('./components/sidebars/right/ConstraintsTab');
const DemoModelLoader = require('./communication/DemoModelLoader');
const Detector = require('./common/Detector');
const ExportTab = require('./components/sidebars/left/ExportTab');
const FeaturesTab = require('./components/sidebars/right/FeaturesTab');
const FileUtils = require('./common/FileUtils');
const Header = require('./components/header/Header');
const HelpForm = require('./components/header/HelpForm');
const I18N = require('./I18N');
const IconButton = require('./components/IconButton');
const ImportTab = require('./components/sidebars/left/ImportTab');
const InfoForm = require('./components/header/InfoForm');
const IssuesTab = require('./components/sidebars/right/IssuesTab');
const Menu = require('./components/overlays/Menu');
const MetricsTab = require('./components/sidebars/right/MetricsTab');
const ModelStorage = require('./communication/ModelStorage');
const Overlay = require('./components/overlays/Overlay');
const PrivacyPolicyForm = require('./components/header/account/PrivacyPolicyForm');
const ProofTab = require('./components/sidebars/right/ProofTab');
const ResetPasswordForm = require('./components/header/account/ResetPasswordForm');
const Router = require('./Router');
const SearchInput = require('./components/header/view/SearchInput');
const Settings = require('./common/Settings');
const SettingsForm = require('./components/header/SettingsForm');
const SideBar = require('./components/sidebars/SideBar');
const SideBarPosition = require('./components/sidebars/SideBarPosition');
const SignInForm = require('./components/header/account/SignInForm');
const SolverProxy = require('./communication/SolverProxy');
const Toast = require('./common/Toast');
const ViewComboBox = require('./components/header/view/ViewComboBox');
const VisualizationGroup = require('./components/visualization/VisualizationGroup');
const ChatLauncher = require('./components/chat/ChatLauncher');
const ChatWindow = require('./components/chat/ChatWindow');

let viewComboBox = null;
let constraintDisplayComboBox = null;
let searchInput = null;
let analysisComboBox = null;

let leftSideBar = null;
let rightSideBar = null;

let importTab = null;
let exportTab = null;
let svgExportCSS = null;

let visualizationGroup = null;
let visualization = null;

(function main () {
  setupI18N();
  setupComponents();

  checkDevice();

  setupSolverConnection();

  setupOverlays();
  setupHeader();
  setupChat();
  setupFooter();
  setupSideBars();
  setupVisualizationGroup();

  setupShortcuts();

  setupDemoModelLoader();
  setupModelStorage();
  setupAccountProxy();
  setupRouter();
})();

function setupI18N () {
  const polyglot = new Polyglot({
    locale: I18N.getLocale(),
    phrases: I18N.getPhrases(),
    pluralRules: I18N.getPluralRules()
  });
  window.t = polyglot.t.bind(polyglot);
}

function setupComponents () {
  viewComboBox = new ViewComboBox();
  constraintDisplayComboBox = new ConstraintDisplayComboBox(viewComboBox);
  searchInput = new SearchInput();
  analysisComboBox = new AnalysisComboBox();

  importTab = new ImportTab();
  exportTab = new ExportTab();

  visualizationGroup = new VisualizationGroup();
  visualization = visualizationGroup.getVisualization();
}

function checkDevice () {
  if (Detector.isMobileDevice()) {
    enableMobileStylesheet();
    setupUndoToasts();
  }
}

function enableMobileStylesheet () {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.type = 'text/css';
  link.href = 'glencoe-mobile.css';

  document.querySelector('head').appendChild(link);
}

function setupUndoToasts () {
  Event.on('featuremodel.closed', (featureModel, showToast) => {
    if (showToast) {
      showUndoToast(`${t('FeatureModel')} ${t('closed')}`, featureModel, () => { visualizationGroup.createOrChangeTab(featureModel); });
    }
  });
}

function showUndoToast (message, featureModel, undo) {
  Toast.showDialog(message, featureModel.getName(), [
    [`<button>${t('Undo')}</button>`, (instance, toast) => {
      Toast.hide(toast);
      undo();
    }]
  ]);
}

function setupSolverConnection () {
  setupAnalysis();
  setupConfiguration();
}

function setupAnalysis () {
  AnalysisQueue.clear();

  analysisComboBox.on(AnalysisComboBox.CLICKED, () => {
    const currentModel = getCurrentModel();
    const analysisId = getCurrentAnalysis();

    if (currentModel && analysisId) {
      executeAnalysis(currentModel, analysisId);
    }
  });

  SolverProxy.on(SolverProxy.ANALYSIS_SUCCESS, onAnalysisSuccess);
  SolverProxy.on(SolverProxy.ANALYSIS_ERROR, onAnalysisError);
}

function executeAnalysis (model, analysisId) {
  if (!(model && analysisId)) {
    return;
  }

  if (analysisId === AnalysisComboBox.RUN_ALL) {
    AnalysisQueue.add(model, Analysis.CONSISTENCY);
    AnalysisQueue.add(model, Analysis.COMMONFEATURES);
    AnalysisQueue.add(model, Analysis.UNIQUEFEATURES);
    AnalysisQueue.add(model, Analysis.DEADFEATURES);
    AnalysisQueue.add(model, Analysis.COMMONALITIES);
    if (model.getConjectures().length > 0) {
      AnalysisQueue.add(model, Analysis.CONJECTURES);
    }
    AnalysisQueue.add(model, Analysis.POSSIBLECONFIGURATIONS);
    AnalysisQueue.add(model, Analysis.ATOMICSETS);
  } else {
    if (analysisId !== Analysis.CONSISTENCY && model.isConsistent() === null) {
      AnalysisQueue.add(model, Analysis.CONSISTENCY);
    }
    AnalysisQueue.add(model, analysisId);
  }

  executeQueuedAnalysis();
}

function executeQueuedAnalysis () {
  if (!AnalysisQueue.isEmpty()) {
    const [model, analysisId] = AnalysisQueue.get();

    if (testAnalysis(model, analysisId)) {
      SolverProxy.executeAnalysis(model, analysisId);
    } else {
      executeQueuedAnalysis();
    }
  }
}

function testAnalysis (model, analysisId) {
  const genorMinDetector = new glencoe.GenorMin(model);
  if (genorMinDetector.getIssues().length > 0) {
    if (model.isConsistent() === null || analysisId === Analysis.CONSISTENCY) {
      // fake a server response for an inconsistent model
      onAnalysisSuccess({
        analysisId: Analysis.CONSISTENCY,
        result: false,
        modelId: model.getId()
      });

      if (analysisId === Analysis.CONSISTENCY) {
        return false;
      }
    }
  }

  const analysisName = analysisComboBox.getSelectOptionText(analysisId);

  if (analysisId !== Analysis.CONSISTENCY && model.isConsistent() === false) {
    Toast.show(t('FutileAnalysis_analysisName', { analysisName }), model.getName());
    return false;
  }

  if (analysisId === Analysis.CONJECTURES && model.getConjectures().length === 0) {
    Toast.show(t('NoConjecturesToCheck'), model.getName());
    return false;
  }

  if (model.containsGENORGroup() && Analysis.requiresEquivalencePreservation(analysisId)) {
    Toast.show(t('AnalysisNotSupportedWithGENOR_analysisName', { analysisName }), model.getName());
    return false;
  }

  return true;
}

function onAnalysisSuccess (data) {
  const featureModel = getModel(data.modelId);
  if (!featureModel) {
    AnalysisQueue.clear();
    return;
  }

  const toastMessages = [];

  switch (data.analysisId) {
    case Analysis.CONSISTENCY:
      featureModel.setIsConsistent(data.result);
      importTab.update(featureModel);
      if (!data.result) {
        AnalysisQueue.clear();
      }
      toastMessages.push(t('FeatureModelConsistency_sc', data.result ? 1 : 0));
      break;
    case Analysis.COMMONFEATURES: {
      featureModel.setCommonFeatures(data.result);
      toastMessages.push(t('CommonFeaturesFound_sc', data.result.length));
      const falseOptionalFeatures = featureModel.getFalseOptionalFeatures().length;
      if (falseOptionalFeatures > 0) {
        toastMessages.push(t('FalseOptionalFeaturesFound_sc', falseOptionalFeatures));
      }
      break;
    }
    case Analysis.UNIQUEFEATURES:
      featureModel.setUniqueFeatures(data.result);
      toastMessages.push(t('UniqueFeaturesFound_sc', data.result.length));
      break;
    case Analysis.DEADFEATURES:
      featureModel.setDeadFeatures(data.result);
      toastMessages.push(t('DeadFeaturesFound_sc', data.result.length));
      break;
    case Analysis.COMMONALITIES:
      featureModel.setCommonalities(data.result);
      toastMessages.push(t('CommonalitiesDetermined'));
      break;
    case Analysis.CONJECTURES:
      featureModel.getConjectures().forEach(conjecture => {
        conjecture.setStatus(data.result.includes(conjecture.getId()));
      });
      toastMessages.push(t('ConjecturesRejected_sc', featureModel.getConjectures().length - data.result.length));
      break;
    case Analysis.POSSIBLECONFIGURATIONS: {
      const possibleConfigurations = new BigNumber(data.result);
      featureModel.setPossibleConfigurations(possibleConfigurations);
      toastMessages.push(t('PossibleConfigurationsFound_formattedNumber_sc', {
        formattedNumber: Common.formatBigInteger(possibleConfigurations),
        smart_count: possibleConfigurations.isZero() ? 0 : (possibleConfigurations.isGreaterThan(1) ? 2 : 1)
      }));
      break;
    }
    case Analysis.ATOMICSETS:
      featureModel.setAtomicSets(data.result);
      toastMessages.push(t('AtomicSetsFound_sc', data.result.length));
      break;
  }

  visualization.update();

  for (let i = 0, n = toastMessages.length; i < n; i++) {
    Toast.show(toastMessages[i], featureModel.getName());
  }

  if (AnalysisQueue.isEmpty()) {
    ModelStorage.store(featureModel);
  } else {
    executeQueuedAnalysis();
  }
}

function onAnalysisError (data) {
  AnalysisQueue.clear();

  const featureModel = getModel(data.modelId);
  if (featureModel) {
    Toast.showError(`${t('UnableExecuteAnalysis')}: ${data.message}`, featureModel.getName());
  }
}

function setupConfiguration () {
  Event.on(Configuration.CREATED, configuration => {
    SolverProxy.executeConfiguration(configuration);
  });

  Event.on(Configuration.CHANGED_DECISION, configuration => {
    SolverProxy.executeConfiguration(configuration);
  });

  SolverProxy.on(SolverProxy.CONFIGURATION_SUCCESS, onConfigurationSuccess);
  SolverProxy.on(SolverProxy.CONFIGURATION_ERROR, onConfigurationError);
}

function onConfigurationSuccess (data) {
  const featureModel = getModel(data.modelId);
  if (featureModel) {
    const configuration = featureModel.getConfiguration(data.configurationId);
    if (configuration) {
      if (configuration.getMode() === ConfigurationMode.AUTOMATIC && data.result.decisions && data.result.status) {
        configuration.setSystemDecisions(data.result.decisions, data.result.status);
      }
    }
  }
}

function onConfigurationError (data) {
  const featureModel = getModel(data.modelId);
  if (featureModel) {
    const configuration = featureModel.getConfiguration(data.configurationId);
    if (configuration && isCurrent(featureModel, configuration)) {
      Toast.showError(`${t('UnableExecuteConfiguration')}: ${data.message}`, configuration.getName());
    }
  }
}

function setupOverlays () {
  Event.on('overlay.show', overlay => {
    if (!(overlay instanceof Menu && overlay.isSubMenu())) {
      Overlay.hideAll();
    }
  });

  Event.on('overlay.showmodal', () => {
    Overlay.disableBody();
  });

  Event.on('overlay.hidemodal', () => {
    Overlay.enableBody();
  });
}

function setupHeader () {
  const header = new Header();

  const viewGroup = header.createGroup(t('View'));
  viewGroup.appendChild(viewComboBox.getElement());
  viewGroup.appendChild(constraintDisplayComboBox.on(ConstraintDisplayComboBox.CHANGED, updateVisualization).getElement());
  viewGroup.appendChild(searchInput.on(SearchInput.SEARCH, searchText => { visualization.search(searchText); }).getElement());
  header.addGroup(viewGroup);

  const analysisGroup = header.createGroup(t('Analysis'));
  analysisGroup.appendChild(analysisComboBox.getElement());
  header.addGroup(analysisGroup);

  const buttonGroup = header.createGroup();
  buttonGroup.appendChild(new IconButton('info_outline', t('Information')).on(IconButton.CLICK, () => { InfoForm.show(); }).getElement());
  buttonGroup.appendChild(new IconButton('help_outline', t('Help')).on(IconButton.CLICK, () => { HelpForm.show(); }).getElement());
  buttonGroup.appendChild(new AccountButton().getElement());
  header.addGroup(buttonGroup);
}

function setupFooter () {
  const footer = document.querySelector('footer');
  if (footer) {
    footer.textContent = `© 2012 C. Bettinger et al., ${t('TrierUAS')}`;
  }
}

function setupSideBars () {
  setupLeftSideBar();
  setupRightSideBar();
}

function setupLeftSideBar () {
  setupImportTab();
  setupExportTab();

  leftSideBar = new SideBar('#leftSideBar', SideBarPosition.LEFT, [
    importTab,
    exportTab
  ]);
}

function setupImportTab () {
  importTab.on(ImportTab.FEATURE_MODEL_SELECTED, featureModel => {
    visualizationGroup.createOrChangeTab(featureModel);
  });

  importTab.on(ImportTab.FEATURE_MODEL_REMOVED, featureModel => {
    visualizationGroup.closeTab(featureModel);
  });
}

function setupExportTab () {
  fetchSVGExportCSS();

  SolverProxy.once(SolverProxy.LIST_SUCCESS, () => {
    exportTab.enableDIMACSExport();
  }).fetchList();

  SolverProxy.on(SolverProxy.DIMACS_REQUEST, () => {
    exportTab.disableDIMACSExport();
  });
  SolverProxy.on(SolverProxy.DIMACS_SUCCESS, () => {
    exportTab.enableDIMACSExport();
  });
  SolverProxy.on(SolverProxy.DIMACS_ERROR, solverError => {
    exportTab.enableDIMACSExport();

    const featureModel = getModel(solverError.modelId);
    if (featureModel) {
      Toast.showError(`${t('UnableConvertDIMACS')}: ${solverError.message}`, featureModel.getName());
    }
  });

  Event.on('featuremodel.selected', featureModel => {
    exportTab.setDisabled(!featureModel);
  });

  checkCurrentView(getCurrentView());
  viewComboBox.on(ViewComboBox.CHANGED, checkCurrentView);

  function checkCurrentView (view) {
    if (view instanceof glencoe.TableView) {
      exportTab.disableSVGExport();
    } else {
      exportTab.enableSVGExport();
    }
  }

  exportTab.on(ExportTab.EXPORTED_TO_DATA, exporter => {
    const currentModel = getCurrentModel();
    if (exporter && currentModel) {
      if (exporter instanceof glencoe.DIMACSExporter) {
        SolverProxy.once(SolverProxy.DIMACS_SUCCESS, () => {
          exportAndDownload(currentModel, exporter);
        }).convertToDIMACS(currentModel);
      } else {
        exportAndDownload(currentModel, exporter);
      }
    }
  });

  exportTab.on(ExportTab.EXPORTED_TO_SVG, () => {
    const currentModel = getCurrentModel();
    let svgElement = visualization.getElement().querySelector('svg');
    if (currentModel && svgElement) {
      svgElement = svgElement.cloneNode(true);

      if (getCurrentConfiguration()) {
        svgElement.classList.add(View.CSS_CLASS_CONFIG);
      }

      const styleElement = document.createElement('style');
      styleElement.textContent = svgExportCSS || '';
      svgElement.insertBefore(styleElement, svgElement.firstElementChild);

      FileUtils.downloadTextFile(PrettyData.xml(`<?xml version="1.0" encoding="utf-8"?>${svgElement.outerHTML}`), `${getExportFileName()}.svg`, 'image/svg+xml');
    }
  });

  exportTab.on(ExportTab.EXPORTED_TO_PNG, async () => {
    const currentModel = visualization.getModel();
    const viewElement = visualization.getElement().querySelector('.view');

    if (currentModel && viewElement) {
      visualization.setDefaultViewPosition();

      try {
        const blob = await domToImage.toBlob(viewElement, {
          width: visualization.getScaleZoomFactor() * viewElement.offsetWidth,
          height: visualization.getScaleZoomFactor() * viewElement.offsetHeight
        });
        FileUtils.downloadFile(blob, `${getExportFileName()}.png`);
      } catch (error) {
        Toast.showError(`${t('UnableExportFeatureModel')}: ${error.message}`, currentModel.getName());
      }
    }
  });
}

async function fetchSVGExportCSS () {
  const response = await fetch('glencoe-svgexport.css');
  const result = response.ok ? await response.text() : null;
  if (result) {
    svgExportCSS = result;
  }
}

function exportAndDownload (featureModel, exporter) {
  const pseudonymize = Settings.get(Settings.PSEUDONYMIZE_EXPORTS);
  const fileName = `${pseudonymize ? featureModel.getPseudonym() : featureModel.getName()}${exporter.getFileExtension()}`;

  try {
    FileUtils.downloadTextFile(exporter.export(featureModel, pseudonymize), fileName, exporter.getMIMEType());
  } catch (error) {
    Toast.showError(`${t('UnableExportFeatureModel')}: ${error.message}`, featureModel.getName());
  }
}

function getExportFileName () {
  const currentModel = visualization.getModel();
  let fileName = currentModel.getName();
  if (getCurrentConfiguration()) {
    fileName += ` - ${getCurrentConfiguration().getName()}`;
  }
  return fileName;
}

function setupRightSideBar () {
  const metricsTab = new MetricsTab();
  const featuresTab = new FeaturesTab();
  const atomicSetsTab = new AtomicSetsTab();
  const constraintsTab = new ConstraintsTab();
  const conjecturesTab = new ConjecturesTab();
  const configurationTab = new ConfigurationTab();
  const issuesTab = new IssuesTab();
  const proofTab = new ProofTab();

  const tabs = [
    metricsTab,
    featuresTab,
    atomicSetsTab,
    constraintsTab,
    conjecturesTab,
    configurationTab,
    issuesTab,
    proofTab
  ];

  rightSideBar = new SideBar('#rightSideBar', SideBarPosition.RIGHT, tabs);

  SolverProxy.on(SolverProxy.ANALYSIS_SUCCESS, updateTabs);

  Event.on(FeatureModel.MODIFIED, (featureModel, modifications) => {
    updateTabs();

    if (modifications.length === 1) {
      const modification = modifications[0];
      if (modification.type === ModificationType.ADDED_CONFIGURATION && featureModel === getCurrentModel()) {
        configurationTab.setConfiguration(modification.configuration);
      }
    }
  });

  function updateTabs () {
    tabs.forEach(tab => {
      tab.update();
    });
  }

  Event.on('featuremodel.selected', featureModel => {
    tabs.forEach(tab => {
      if (typeof tab.setModel === 'function') {
        tab.setModel(featureModel);
      }
    });
  });

  Event.on(FeatureNode.HOVERED, feature => {
    tabs.forEach(tab => {
      if (typeof tab.setFeature === 'function') {
        tab.setFeature(feature);
      }
    });
  });
}

function setupVisualizationGroup () {
  updateVisualization();
}

function updateVisualization () {
  visualization.setView(getCurrentView(), false);
  visualization.setConstraintDisplay(getCurrentConstraintDisplay(), false);
  visualization.update();
}

function setupShortcuts () {
  Mousetrap.bind('alt+n', event => { event.preventDefault(); visualizationGroup.showCreateFeatureModelForm(); });
  Mousetrap.bind('alt+c', event => {
    event.preventDefault();
    const model = getCurrentModel();
    if (model) {
      model.clone();
    }
  });
  Mousetrap.bind('alt+o', event => { event.preventDefault(); Event.emit('browse'); });
  Mousetrap.bind('alt+s', event => { event.preventDefault(); Event.emit('export'); });
  Mousetrap.bind('alt+w', event => { event.preventDefault(); visualizationGroup.closeTab(getCurrentModel()); });
  Mousetrap.bind('alt+left', event => { event.preventDefault(); visualizationGroup.selectPreviousTab(); });
  Mousetrap.bind('alt+right', event => { event.preventDefault(); visualizationGroup.selectNextTab(); });
  Mousetrap.bind('alt+up', event => {
    event.preventDefault();
    leftSideBar.minimize();
    rightSideBar.minimize();
    visualization.zoomToFit();
  });
  Mousetrap.bind('f10', event => { event.preventDefault(); visualization.zoomToFit(); });
  Mousetrap.bind('f11', event => { event.preventDefault(); visualizationGroup.toggleFullscreen(); });

  Mousetrap.bind('alt+v', event => { event.preventDefault(); viewComboBox.selectNext(); });
  Mousetrap.bind('alt+f', event => { event.preventDefault(); searchInput.focus(); });
  Mousetrap.bind('f8', event => { event.preventDefault(); executeAnalysis(getCurrentModel(), getCurrentAnalysis()); });
  Mousetrap.bind('shift+f8', event => { event.preventDefault(); executeAnalysis(getCurrentModel(), AnalysisComboBox.RUN_ALL); });
  Mousetrap.bind('f1', event => { event.preventDefault(); HelpForm.show(); });
  Mousetrap.bind('alt+i', event => { event.preventDefault(); InfoForm.show(); });
  Mousetrap.bind('alt+a', event => { event.preventDefault(); SettingsForm.show(); });
}

function setupDemoModelLoader () {
  AccountProxy.once(AccountProxy.SIGN_IN, () => {
    if (DemoModelLoader.shouldShowDemoModel()) {
      DemoModelLoader.showDemoModel();
    }
  });

  Event.on(FeatureModel.MODIFIED, (featureModel, modifications) => {
    if (DemoModelLoader.isDemoModel(featureModel) && modifications.length > 0) {
      featureModel.clone();
      featureModel.reset();
      Toast.show(t('DemoModelCloned'), featureModel.getName());
    }
  });
}

function setupModelStorage () {
  AccountProxy.once(AccountProxy.SIGN_IN, () => ModelStorage.restore());

  Event.on(FeatureModel.MODIFIED, featureModel => ModelStorage.store(featureModel));
}

function setupAccountProxy () {
  AccountProxy.once(AccountProxy.SIGN_IN, isSignedIn => {
    if (isSignedIn) {
      AccountProxy.updateSettings(Settings.exportLocalSettings());

      if (!AccountProxy.hasSettings() && AccountProxy.getAuthenticationProvider() !== glencoe.AuthenticationProvider.LOCAL) {
        PrivacyPolicyForm.show();
      }
    }
  }).fetchUser();
}

function setupRouter () {
  Router.setup({
    'activateAccount/:mail/:code': {
      on: activateAccount
    },
    'resetPassword/:mail/:code': {
      on: params => ResetPasswordForm.show(decodeURI(params.mail), params.code)
    }
  });
}

async function activateAccount (params) {
  try {
    await AccountProxy.local.activateAccount(decodeURI(params.mail), params.code);
    SignInForm.show();
    Toast.show(t('AccountActivated'), t('ActivateAccount'));
  } catch (error) {
    Toast.showError(error.message, t('ActivateAccount'));
  }
}

function getCurrentView () {
  return viewComboBox.getSelectedItem();
}

function getCurrentConstraintDisplay () {
  return constraintDisplayComboBox.getSelectedItem();
}

function getCurrentAnalysis () {
  return analysisComboBox.getSelectedItem();
}

function isCurrent (featureModel, configuration = null) {
  let result = featureModel && featureModel === getCurrentModel();

  if (result && configuration) {
    result = configuration === getCurrentConfiguration();
  }

  return result;
}

function getCurrentModel () {
  return visualization.getModel();
}

function getCurrentConfiguration () {
  return visualization.getConfiguration();
}

function getModel (id) {
  return importTab.getFeatureModel(id);
}

function setupChat () {
  let chatLauncher = null;
  let chatWindow = null;

  try {
    // ChatWindow gets callbacks into Main so modes can access the current model and import GFMs.
    chatLauncher = new ChatLauncher();
    chatWindow = new ChatWindow({
      getCurrentModel,
      importGFMModel
    });
  } catch (error) {
    Toast.showError(error.message, 'Chat');
    return;
  }

  chatLauncher.on(ChatLauncher.CLICK, () => {
    chatWindow.toggle();
  });
  chatWindow.on(ChatWindow.SHOW, () => {
    chatLauncher.hide();
  });
  chatWindow.on(ChatWindow.HIDE, () => {
    chatLauncher.show();
  });

  document.body.appendChild(chatWindow.getElement());
  document.body.appendChild(chatLauncher.getElement());
}

function importGFMModel (featureModel, options = {}) {
  // AI adjustments replace the current model directly; newly generated models keep the normal import dialog.
  const existingFeatureModel = importTab.getFeatureModel(featureModel.getId());
  if (existingFeatureModel && options.target === 'current') {
    importTab.removeFeatureModel(existingFeatureModel, false);
  }

  importTab.addFeatureModel(featureModel, true);
}
