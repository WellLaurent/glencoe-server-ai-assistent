const fs = require('node:fs');
const path = require('node:path');

const I18N = require('../../I18N');
const md2html = require('../../../md/md2html').md2html;
const Router = require('./Router');

const MARKDOWN_EXTENSION = '.md';

const mdDirectory = path.join(path.dirname(require.main.filename), '..', 'webapp');
const mdFilenames = fs.readdirSync(mdDirectory).filter(fileName => path.extname(fileName) === MARKDOWN_EXTENSION);

const mdFiles = new Map();
for (const mdFilename of mdFilenames) {
  mdFiles.set(path.basename(mdFilename, MARKDOWN_EXTENSION), fs.readFileSync(path.join(mdDirectory, mdFilename), 'utf8'));
}

const router = Router.create();

router.get('/', (request, response) => {
  Router.sendText(response, I18N.t(request, 'MissingParameter'), 400);
});

router.get('/:id', (request, response) => {
  const id = request.params.id;

  if (mdFiles.has(id)) {
    Router.send(response, md2html(mdFiles.get(id), { title: id }));
  } else {
    Router.sendText(response, I18N.t(request, 'InvalidParameter_id', { id }), 404);
  }
});

module.exports = router;
