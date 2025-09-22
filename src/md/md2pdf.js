#!/usr/bin/env node

const fs = require('fs');
const parseArguments = require('minimist');
const path = require('path');
const pdf = require('html-pdf');

const md2html = require('./md2html').md2html;

try {
  const args = parseArguments(process.argv.slice(2));

  if (args.help) {
    printUsage();
    process.exit();
  }

  if (args._.length === 0) {
    throw new Error('Argument MDFILE missing');
  } else if (args._.length > 1) {
    throw new Error('Unknown arguments');
  }

  let mdFile = args._[0];
  if (!path.isAbsolute(mdFile)) {
    mdFile = path.resolve(process.cwd(), mdFile);
  }

  if (!fs.existsSync(mdFile)) {
    throw new Error(`File '${mdFile}' does not exist`);
  }

  const mdFileContent = fs.readFileSync(mdFile).toString();
  const htmlFileContent = md2html(mdFileContent, { print: true });
  const pdfOptions = getPDFOptions(mdFile);
  const outFile = getOutFile(mdFile, args.output);

  pdf.create(htmlFileContent, pdfOptions).toFile(outFile, (error, result) => {
    if (error) {
      console.error(error);
      process.exit(1);
    } else {
      console.log(result.filename);
    }
  });
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

function printUsage () {
  console.log('Usage: node md2pdf.js MDFILE [--output PDFFILE]\n');
  console.log('   MDFILE     Absolute or relative path of input Markdown file to convert');
  console.log('   --output   Absolute or relative path of output PDF file to create');
  console.log('   --help     Prints this usage information');
}

function getPDFOptions (mdFile) {
  const PDF_OPTIONS = {
    format: 'A4',
    orientation: 'portrait',
    border: '22.5mm',
    type: 'pdf',
    quality: '100'
  };

  const pdfOptions = JSON.parse(JSON.stringify(PDF_OPTIONS));
  pdfOptions.base = 'file:///' + path.dirname(mdFile).split(path.sep).join('/') + '/';
  return pdfOptions;
}

function getOutFile (mdFile, outputArg) {
  const outFileDir = path.dirname(mdFile);
  const outFileName = path.basename(mdFile, '.md') + '.pdf';
  let outFile = path.join(outFileDir, outFileName);

  if (outputArg) {
    if (path.isAbsolute(outputArg)) {
      outFile = outputArg;
    } else {
      outFile = path.resolve(process.cwd(), outputArg);
    }
  }

  return outFile;
}
