const glencoe = require('../../../../../lib/glencoe-lib');
const Common = glencoe.Common;
const Event = glencoe.Event;
const FeatureModel = glencoe.FeatureModel;
const Importer = glencoe.Importer;

const BrowseButton = require('./BrowseButton');
const FeatureModelList = require('./FeatureModelList');
const ModelStorage = require('../../../communication/ModelStorage');
const SideBarTab = require('../SideBarTab');
const Toast = require('../../../common/Toast');

class ImportTab extends SideBarTab {
  constructor () {
    super('Import', 'file_upload', t('Import'), false);

    this.element.classList.add('importTab');

    this.importers = new Map();
    this.importers.set('XMI', glencoe.VControlImporter);
    this.importers.set('JSON', glencoe.GFMImporter);

    this.buildChildren();

    Event.on('files.loaded', (files, select, store) => {
      for (const file of files) {
        this.importFromFile(file, select, store);
      }
    });

    Event.on('featuremodel.created', featureModel => {
      this.addFeatureModel(featureModel, true);
    });

    Event.on(FeatureModel.CLONED, featureModel => {
      this.addFeatureModel(featureModel, true);
    });
  }

  buildChildren () {
    super.buildChildren();

    this.appendBrowseButton();
    this.appendFeatureModelList();
  }

  appendBrowseButton () {
    this.appendTitle(t('Import'));

    this.element.appendChild(new BrowseButton().getElement());
  }

  appendFeatureModelList () {
    this.appendTitle(t('Models'));

    this.featureModelList = new FeatureModelList();
    this.featureModelList.on(FeatureModelList.CLICKED, featureModel => {
      this.selectFeatureModel(featureModel);
    });
    this.featureModelList.on(FeatureModelList.DELETED, featureModel => {
      this.removeFeatureModel(featureModel);
    });
    this.element.appendChild(this.featureModelList.getElement());
  }

  importFromFile (file, select = false, store = true) {
    const fileExtension = Common.getFileExtension(file.name);
    const importer = this.createImporter(fileExtension);
    if (importer) {
      importer.on(Importer.ERROR, error => {
        this.onError(error, file);
      });
      importer.once(Importer.COMPLETE, () => {
        for (const featureModel of importer.getModels()) {
          this.addFeatureModel(featureModel, select, store);
        }
      });

      const fileReader = new window.FileReader();
      fileReader.addEventListener('error', error => {
        this.onError(error, file);
      });
      fileReader.addEventListener('load', () => {
        importer.import(fileReader.result);
      });
      fileReader.readAsArrayBuffer(file);
    } else {
      this.onError(new Error(t('UnknownFileFormat')), file);
    }
  }

  createImporter (fileExtension) {
    fileExtension = fileExtension.toUpperCase();
    return this.importers.has(fileExtension) ? new (this.importers.get(fileExtension))() : null;
  }

  onError (error, file) {
    Toast.showError(`${t('ImportFailed')}: ${error.message}`, file.name);
  }

  addFeatureModel (featureModel, select = false, store = true) {
    const sameFeatureModel = this.getFeatureModel(featureModel.getId());
    if (sameFeatureModel) {
      Toast.showDialog(`${t('FeatureModelAlreadyImported')}`, '', [
        [`<button class="cta">${t('Skip')}</button>`, (instance, toast) => {
          Toast.hide(toast);
        }],
        [`<button>${t('Overwrite')}</button>`, (instance, toast) => {
          Toast.hide(toast);

          this.removeFeatureModel(sameFeatureModel, false);
          this.add(featureModel, select, store);
        }]
      ], { timeout: false });
    } else {
      this.add(featureModel, select, store);
    }
  }

  add (featureModel, select, store) {
    if (!this.featureModelList.hasItem(featureModel)) {
      this.featureModelList.addItem(featureModel);

      if (select) {
        this.selectFeatureModel(featureModel);
      }

      if (store) {
        ModelStorage.store(featureModel, false);
      }
    }
  }

  selectFeatureModel (featureModel) {
    if (featureModel) {
      this.emit(ImportTab.FEATURE_MODEL_SELECTED, featureModel);
    }
  }

  removeFeatureModel (featureModel, showToast = true) {
    if (featureModel && this.featureModelList.hasItem(featureModel)) {
      this.featureModelList.deleteItem(featureModel);

      ModelStorage.delete(featureModel);

      this.emit(ImportTab.FEATURE_MODEL_REMOVED, featureModel, showToast);
    }
  }

  getFeatureModel (id) {
    return this.featureModelList.getItems().find(featureModel => featureModel.getId() === id);
  }

  update (featureModel = null) {
    if (featureModel) {
      this.featureModelList.updateItems();
    } else {
      super.update();
    }
  }
}

ImportTab.FEATURE_MODEL_SELECTED = 'GLENCOE_IMPORTTAB_FEATURE_MODEL_SELECTED';
ImportTab.FEATURE_MODEL_REMOVED = 'GLENCOE_IMPORTTAB_FEATURE_MODEL_REMOVED';

module.exports = ImportTab;
