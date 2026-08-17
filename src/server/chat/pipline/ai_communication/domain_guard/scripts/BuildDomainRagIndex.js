#!/usr/bin/env node
// Baut den lokalen Embedding-Index für die DomainGuard-RAG-Beispiele.
const fs = require('node:fs/promises');
const path = require('node:path');

const {
  DOMAIN_RAG_EXAMPLES_PATH,
  DOMAIN_RAG_INDEX_PATH,
  DOMAIN_EMBEDDING_MODEL
} = require('../js/DomainGuardConfig');

const { buildDomainRagIndexFromExamples } = require('../js/DomainRAG');

async function main () {
  const examplesPath = process.argv[2] || DOMAIN_RAG_EXAMPLES_PATH;
  const indexPath = process.argv[3] || DOMAIN_RAG_INDEX_PATH;

  const raw = await fs.readFile(examplesPath, 'utf8');
  const examples = JSON.parse(raw);

  if (!Array.isArray(examples)) {
    throw new Error('RAG examples file must contain a JSON array.');
  }

  console.log(`Building DomainGuard RAG index with model: ${DOMAIN_EMBEDDING_MODEL}`);
  console.log(`Examples: ${examples.length}`);

  const indexed = await buildDomainRagIndexFromExamples(examples);

  await fs.mkdir(path.dirname(indexPath), { recursive: true });
  await fs.writeFile(
    indexPath,
    JSON.stringify(
      {
        embedding_model: DOMAIN_EMBEDDING_MODEL,
        created_at: new Date().toISOString(),
        examples: indexed
      },
      null,
      2
    ),
    'utf8'
  );

  console.log(`Wrote ${indexed.length} indexed examples to ${indexPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
