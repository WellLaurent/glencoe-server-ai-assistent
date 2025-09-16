const diff = require('diff');

const assert = require('assert');
const fs = require('fs');

const VControlImporter = require('../../src/importer/VControlImporter');
const VControlExporter = require('../../src/exporter/VControlExporter');
const Importer = require('../../src/importer/Importer');

suite('VControlImporter.import() - VControlExporter.export()', () => {
  test('roundtrip should produce identical file content except from timestamp ', function (done) {
    const buffer = fs.readFileSync('./test/import-export/UncommonConstraints.xmi');

    const importer = new VControlImporter();
    const exporter = new VControlExporter();

    importer.on(Importer.ERROR, error => {
      done(error);
    });

    importer.on(Importer.COMPLETE, () => {
      const importedModel = importer.getModels().values().next().value;
      if (!importedModel) {
        return;
      }

      const diffs = diff.diffWords(exporter.export(importedModel), buffer.toString());

      assert.ok(diffs.every(change => !(change.added || change.removed)), 'Diff contains changes');
      done();
    });

    importer.import(buffer);
  });
});
