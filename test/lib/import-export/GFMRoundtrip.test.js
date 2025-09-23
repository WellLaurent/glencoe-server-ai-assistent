const { suite, test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');

const glencoe = require('../../../src/lib/glencoe-lib');
const GFMExporter = glencoe.GFMExporter;
const GFMImporter = glencoe.GFMImporter;
const Importer = glencoe.Importer;

suite('GFMImporter.import() - GFMExporter.export()', () => {
  test('roundtrip should produce identical file content except from timestamp ', async () => {
    const buffer = fs.readFileSync('./test/models/UncommonConstraints.gfm.json');

    const importer = new GFMImporter();
    const exporter = new GFMExporter();

    importer.on(Importer.ERROR, error => {
      return Promise.reject(error);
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
    });

    importer.import(buffer);
  });
});
