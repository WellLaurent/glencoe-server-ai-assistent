const glencoe = require('../../../../../lib/glencoe-lib');
const Event = glencoe.Event;

const AccountProxy = require('../../../communication/AccountProxy');
const IconLabelButton = require('../../IconLabelButton');
const Settings = require('../../../common/Settings');
const SideBarTab = require('../SideBarTab');

const EXPORTERS = {
  GFM: new glencoe.GFMExporter(),
  SPASS: new glencoe.SPASSExporter(),
  'v.control': new glencoe.VControlExporter(),
  'pure::variants': new glencoe.PureVariantsExporter()
};

const DIMACS_EXPORTER = new glencoe.DIMACSExporter();

class ExportTab extends SideBarTab {
  constructor () {
    super('Export', 'file_download', t('Export'), false);

    this.element.classList.add('exportTab');

    this.buttons = [];

    this.buildChildren();

    this.disableDIMACSExport();
    this.disableSVGExport();
    this.enable();

    Event.on('export', () => {
      this.emit(ExportTab.EXPORTED_TO_DATA, EXPORTERS.GFM);
    });

    this.readSettings();
    AccountProxy.once(AccountProxy.SIGN_IN, this.readSettings.bind(this));
  }

  buildChildren () {
    super.buildChildren();

    this.appendDataFileButtons();
    this.appendExportOptions();
    this.appendGraphicFileButtons();
  }

  appendDataFileButtons () {
    this.appendTitle(t('DataFormats'));

    for (const exporterId in EXPORTERS) {
      const button = new IconLabelButton('file_download', exporterId, t('ExportTab.exportModelButton_format', { format: exporterId })).on(IconLabelButton.CLICK, () => {
        this.emit(ExportTab.EXPORTED_TO_DATA, EXPORTERS[exporterId]);
      });
      this.buttons.push(button);
      this.element.appendChild(button.getElement());
    }

    this.dimacsButton = new IconLabelButton('file_download', 'DIMACS', t('ExportTab.exportModelButton_format', { format: 'DIMACS' })).on(IconLabelButton.CLICK, () => {
      this.emit(ExportTab.EXPORTED_TO_DATA, DIMACS_EXPORTER);
    });
    this.element.appendChild(this.dimacsButton.getElement());
  }

  appendExportOptions () {
    const pseudonymizeExportsDiv = document.createElement('div');

    this.pseudonymizeExportsCheckbox = document.createElement('input');
    this.pseudonymizeExportsCheckbox.type = 'checkbox';
    this.pseudonymizeExportsCheckbox.addEventListener('change', () => { Settings.set(Settings.PSEUDONYMIZE_EXPORTS, this.pseudonymizeExportsCheckbox.checked); });
    pseudonymizeExportsDiv.appendChild(this.pseudonymizeExportsCheckbox);

    const pseudonymizeExportsLabel = document.createElement('label');
    pseudonymizeExportsLabel.textContent = t('ExportTab.pseudonymizeExportsLabel.textContent');
    pseudonymizeExportsLabel.title = t('ExportTab.pseudonymizeExportsLabel.title');
    pseudonymizeExportsDiv.appendChild(pseudonymizeExportsLabel);

    this.element.appendChild(pseudonymizeExportsDiv);
  }

  appendGraphicFileButtons () {
    this.appendTitle(t('GraphicFormats'));

    this.svgExportButton = new IconLabelButton('file_download', 'SVG', t('ExportTab.exportViewButton_format', { format: 'SVG' })).on(IconLabelButton.CLICK, () => {
      this.emit(ExportTab.EXPORTED_TO_SVG);
    });
    this.element.appendChild(this.svgExportButton.getElement());

    const pngExportButton = new IconLabelButton('file_download', 'PNG', t('ExportTab.exportViewButton_format', { format: 'PNG' })).on(IconLabelButton.CLICK, () => {
      this.emit(ExportTab.EXPORTED_TO_PNG);
    });
    this.buttons.push(pngExportButton);
    this.element.appendChild(pngExportButton.getElement());
  }

  enableDIMACSExport () {
    this.dimacsExportEnabled = true;
    this.updateButtons();
  }

  disableDIMACSExport () {
    this.dimacsExportEnabled = false;
    this.updateButtons();
  }

  enableSVGExport () {
    this.svgExportEnabled = true;
    this.updateButtons();
  }

  disableSVGExport () {
    this.svgExportEnabled = false;
    this.updateButtons();
  }

  enable () {
    this.setDisabled(false);
  }

  disable () {
    this.setDisabled(true);
  }

  setDisabled (value) {
    this.enabled = !value;
    this.updateButtons();
  }

  updateButtons () {
    if (this.enabled) {
      for (const button of this.buttons) {
        button.enable();
      }

      if (this.dimacsExportEnabled) {
        this.dimacsButton.enable();
      } else {
        this.dimacsButton.disable();
      }

      if (this.svgExportEnabled) {
        this.svgExportButton.enable();
      } else {
        this.svgExportButton.disable();
      }
    } else {
      for (const button of this.buttons) {
        button.disable();
      }
      this.dimacsButton.disable();
      this.svgExportButton.disable();
    }
  }

  readSettings () {
    this.pseudonymizeExportsCheckbox.checked = Settings.get(Settings.PSEUDONYMIZE_EXPORTS);
  }
}

ExportTab.EXPORTED_TO_DATA = 'GLENCOE_EXPORTTAB_EXPORTED_TO_DATA';
ExportTab.EXPORTED_TO_PNG = 'GLENCOE_EXPORTTAB_EXPORTED_TO_PNG';
ExportTab.EXPORTED_TO_SVG = 'GLENCOE_EXPORTTAB_EXPORTED_TO_SVG';

module.exports = ExportTab;
