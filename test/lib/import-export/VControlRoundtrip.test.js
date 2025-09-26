const assert = require('node:assert');
const fs = require('node:fs');

const diff = require('diff');

const glencoe = require('../../../src/lib/glencoe-lib');
const Importer = glencoe.Importer;
const VControlExporter = glencoe.VControlExporter;
const VControlImporter = glencoe.VControlImporter;

suite('VControlImporter.import() - VControlExporter.export()', () => {
  test('roundtrip should produce identical file content except from timestamp ', done => {
    const buffer = fs.readFileSync('./test/models/UncommonConstraints.xmi');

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
