#!/usr/bin/env node
// Kleiner Test für die RAG-Suche ohne DomainGate-LLM.
const { retrieveSimilarDomainExamples } = require('../js/DomainRAG');

async function main () {
  const args = process.argv.slice(2);
  const language = args.includes('--en') ? 'en' : 'de';
  const prompt = args.filter((arg) => !['--en', '--de'].includes(arg)).join(' ') ||
    'Bitte prüfe, ob diese Beschreibung konsistent ist.';

  const examples = await retrieveSimilarDomainExamples(prompt, {
    language,
    limit: 3
  });

  console.log(JSON.stringify(examples, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
