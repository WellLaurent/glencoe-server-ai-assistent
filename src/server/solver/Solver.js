const httpContext = require('express-http-context'); // must be the first required module

const proc = require('child_process');

const Common = require('../../lib/glencoe-lib').Common;

const I18N = require('../I18N');
const TempFile = require('./TempFile');

const CHUNK_SIZE = 100;

class Solver {
  constructor (name, cmd) {
    this._name = name;
    this.cmd = cmd;

    this.analyses = new Map();
  }

  get id () {
    return this.name.toUpperCase();
  }

  get name () {
    return this._name;
  }

  addAnalysis (analysisId, analysisFunction) {
    if (this.analyses.has(analysisId)) {
      throw new Error(`Analysis '${analysisId}' already added to solver '${this.name}'`);
    }
    this.analyses.set(analysisId, analysisFunction.bind(this));
  }

  supportsAnalysis (analysisId) {
    return this.analyses.has(analysisId);
  }

  get supportedAnalyses () {
    return this.analyses.keys();
  }

  executeAnalysis (analysisId, formulae) {
    if (!this.supportsAnalysis(analysisId)) {
      throw new Error(`Solver '${this.name}' does not support analysis '${analysisId}'`);
    }
    return this.analyses.get(analysisId)(formulae);
  }

  execMultiple (fileContents, args, parseOutput = this.parseSAT) {
    return Common.createChunkedArray(fileContents, CHUNK_SIZE).reduce((previousChunkPromise, currentChunk) => {
      return previousChunkPromise.then(results => {
        return Promise.all(currentChunk.map(fileContent => {
          return this.exec(fileContent, args, parseOutput);
        })).then(chunkResults => {
          return results.concat(chunkResults);
        });
      });
    }, Promise.resolve([]));
  }

  exec (fileContent, args, parseOutput = this.parseSAT) {
    return this.writeFile(fileContent).then(file => {
      return this.execFile(file, args, parseOutput);
    });
  }

  execFile (file, args, parseOutput = this.parseSAT) {
    const userLocale = httpContext.get(I18N.CONTEXT);

    return new Promise((resolve, reject) => {
      proc.execFile(this.cmd, args.concat([file]), (error, stdout) => {
        TempFile.delete(file);

        if (error && error.code === 'EAGAIN') {
          reject(I18N.t(userLocale, 'UlimitExceeded'));
        }

        try {
          const result = parseOutput.call(this, stdout);
          resolve(result);
        } catch (error) {
          reject(error.message);
        }
      });
    });
  }

  spawn (fileContent, args, parseOutput = this.parseSAT) {
    return this.writeFile(fileContent).then(file => {
      return this.spawnFile(file, args, parseOutput);
    });
  }

  spawnFile (file, args, parseOutput = this.parseSAT) {
    return new Promise((resolve, reject) => {
      let stdout = '';
      const childProcess = proc.spawn(this.cmd, args.concat([file]));
      childProcess.on('error', error => {
        TempFile.delete(file);

        reject(error.messsage);
      });
      childProcess.stdout.on('data', data => {
        try {
          stdout += data;
        } catch (error) {
          reject(error.message);
        }
      });
      childProcess.on('close', () => {
        TempFile.delete(file);

        try {
          const result = parseOutput.call(this, stdout);
          resolve(result);
        } catch (error) {
          reject(error.message);
        }
      });
    });
  }

  writeFile (fileContent) {
    return TempFile.write(fileContent);
  }

  parseSAT (output) { // eslint-disable-line no-unused-vars
    throw new Error('Unable to determine satisfiability');
  }

  parseSHARPSAT (output) { // eslint-disable-line no-unused-vars
    throw new Error('Unable to determine the number of satisfying assignments');
  }

  checkConjectures (conjectureFileContents, conjectureIds, args) {
    return this.execMultiple(conjectureFileContents, args).then(results => {
      return Promise.resolve(this.parseConfirmedConjectures(results, conjectureIds));
    });
  }

  getConjectureFileContents (formula, conjectures) {
    const result = new Map();
    for (const id in conjectures) {
      result.set(id, this.getConjectureFileContent(formula, conjectures[id]));
    }
    return result;
  }

  getConjectureFileContent (formula, conjecture) { // eslint-disable-line no-unused-vars
    throw new Error('Unable to get file content');
  }

  parseConfirmedConjectures (results, conjectureIds) {
    const confirmedConjectureIds = [];
    for (let i = 0; i < results.length; i++) {
      if (results[i] === false) {
        confirmedConjectureIds.push(conjectureIds[i]);
      }
    }
    return confirmedConjectureIds;
  }

  checkConjectureForEachVariable (formula, conjectureTemplate, variables, args) {
    const fileContents = [];
    for (let i = 1; i < variables.length; i++) {
      fileContents.push(this.getConjectureFileContent(formula, conjectureTemplate.replace(Solver.VARIABLE_PLACEHOLDER, i)));
    }

    return this.execMultiple(fileContents, args).then(results => {
      return Promise.resolve(this.parseVariablesWithConfirmedConjecture(results, variables));
    });
  }

  parseVariablesWithConfirmedConjecture (results, variables) {
    const confirmedVariables = [];
    for (let i = 0; i < results.length; i++) {
      if (results[i] === false) {
        confirmedVariables.push(variables[i + 1]); // 1-based SPASS predicate index -> variables[0] === null
      }
    }
    return confirmedVariables;
  }

  checkAtomicSets (conjectureFileContents, variablePairs, variables, args) {
    return this.execMultiple(conjectureFileContents, args).then(results => {
      return Promise.resolve(this.parseAtomicSets(results, variablePairs, variables));
    });
  }

  parseAtomicSets (results, variablePairs, variables) {
    let indices = [];

    // filter pairs of equivalent features
    const equivalentPairs = [];
    for (let i = 0; i < results.length; i++) {
      if (results[i] === false) {
        const equivalentPair = variablePairs[i];
        equivalentPairs.push(equivalentPair);
        indices.push(equivalentPair[0], equivalentPair[1]);
      }
    }

    // set of features that are part of some atomic set
    indices = Array.from(new Set(indices));

    // collect sets of equivalent features
    const atomicSets = {};

    while (indices.length > 0) {
      const index = indices.shift();

      for (const equivalentPair of equivalentPairs) {
        if (equivalentPair[0] === index) {
          if (!atomicSets[index]) {
            atomicSets[index] = [index];
          }
          atomicSets[index].push(equivalentPair[1]);

          const rightIndex = indices.indexOf(equivalentPair[1]);
          if (rightIndex > -1) {
            indices.splice(rightIndex, 1);
          }
        }
      }
    }

    return Promise.resolve(Object.values(atomicSets).map(set => set.map(index => variables[index])));
  }
}

Solver.VARIABLE_PLACEHOLDER = '{*VARIABLE*}';

Solver.CONJECTURES_NOT_FOUND = 'No conjectures found';
Solver.DESELECTED_VARIABLES_NOT_FOUND = 'No deselected variables found';
Solver.DIMACS_NOT_FOUND = 'No DIMACS formula found';
Solver.SELECTED_VARIABLES_NOT_FOUND = 'No selected variables found';
Solver.SPASS_NOT_FOUND = 'No SPASS formula found';
Solver.VARIABLES_NOT_FOUND = 'No variables found';

module.exports = Solver;
