const assert = require('assert');
const fs = require('fs');

const GFMImporter = require('../../src/importer/GFMImporter');
const GFMExporter = require('../../src/exporter/GFMExporter');
const Importer = require('../../src/importer/Importer');

suite('GFMImporter.import() - GFMExporter.export()', () => {
  test('roundtrip should produce identical file content except from timestamp ', function (done) {
    const buffer = fs.readFileSync('./test/import-export/UncommonConstraints.gfm.json');

    const importer = new GFMImporter();
    const exporter = new GFMExporter();

    importer.on(Importer.ERROR, error => {
      done(error);
    });

    importer.on(Importer.COMPLETE, () => {
      let importedModel = importer.getModels().values().next().value;
      if (!importedModel) {
        return;
      }

      let exportedModel = JSON.parse(exporter.export(importedModel));
      delete exportedModel.timestamp;
      exportedModel = JSON.stringify(exportedModel);

      importedModel = JSON.parse(buffer.toString());
      delete importedModel.timestamp;
      importedModel = JSON.stringify(importedModel);

      assert.strictEqual(exportedModel, importedModel);
      done();
    });

    importer.import(buffer);
  });
});
