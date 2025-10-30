const assert = require('node:assert');
const fs = require('node:fs');

const BigNumber = require('bignumber.js');

const glencoe = require('../../src/lib/glencoe-lib');
const Analysis = glencoe.Analysis;
const AndTerm = glencoe.AndTerm;
const Conjecture = glencoe.Conjecture;
const FeatureTerm = glencoe.FeatureTerm;
const NotTerm = glencoe.NotTerm;
const generateUniqueID = glencoe.Common.generateUniqueID;

const SolverFarm = require('../../src/server/solver/SolverFarm');
const Utils = require('../Utils');

Utils.disableLicense();

suite('FaMa Test Suite v1.2', function () {
  suite('Void Feature Model', () => {
    suite('VM-1', () => {
      testAnalysis('./test/models/fama/VM-1.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-2', () => {
      testAnalysis('./test/models/fama/VM-2.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-3', () => {
      testAnalysis('./test/models/fama/VM-3.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-4', () => {
      testAnalysis('./test/models/fama/VM-4.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-5', () => {
      testAnalysis('./test/models/fama/VM-5.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-6', () => {
      testAnalysis('./test/models/fama/VM-6.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-7', () => {
      testAnalysis('./test/models/fama/VM-7.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-8', () => {
      testAnalysis('./test/models/fama/VM-8.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-9', () => {
      testAnalysis('./test/models/fama/VM-9.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-10', () => {
      testAnalysis('./test/models/fama/VM-10.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-11', () => {
      testAnalysis('./test/models/fama/VM-11.gfm.json', Analysis.CONSISTENCY, false);
    });

    suite('VM-12', () => {
      testAnalysis('./test/models/fama/VM-12.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-13', () => {
      testAnalysis('./test/models/fama/VM-13.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-14', () => {
      testAnalysis('./test/models/fama/VM-14.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-15', () => {
      testAnalysis('./test/models/fama/VM-15.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-16', () => {
      testAnalysis('./test/models/fama/VM-16.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-17', () => {
      testAnalysis('./test/models/fama/VM-17.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-18', () => {
      testAnalysis('./test/models/fama/VM-18.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-19', () => {
      testAnalysis('./test/models/fama/VM-19.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-20', () => {
      testAnalysis('./test/models/fama/VM-20.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-21', () => {
      testAnalysis('./test/models/fama/VM-21.gfm.json', Analysis.CONSISTENCY, false);
    });

    suite('VM-22', () => {
      testAnalysis('./test/models/fama/VM-22.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-23', () => {
      testAnalysis('./test/models/fama/VM-23.gfm.json', Analysis.CONSISTENCY, false);
    });

    suite('VM-24', () => {
      testAnalysis('./test/models/fama/VM-24.gfm.json', Analysis.CONSISTENCY, false);
    });
  });

  suite('Valid Product', () => {
    suite('VP-1', () => {
      testProduct('./test/models/fama/VM-1.gfm.json', ['A', 'B'], true);
    });

    suite('VP-2', () => {
      testProduct('./test/models/fama/VM-1.gfm.json', ['A'], false);
    });

    suite('VP-3', () => {
      testProduct('./test/models/fama/VM-2.gfm.json', ['A'], true);
    });

    suite('VP-4', () => {
      testProduct('./test/models/fama/VM-2.gfm.json', ['A', 'B'], true);
    });

    suite('VP-5', () => {
      testProduct('./test/models/fama/VM-3.gfm.json', ['A', 'B'], true);
    });

    suite('VP-6', () => {
      testProduct('./test/models/fama/VM-3.gfm.json', ['A', 'B', 'C'], true);
    });

    suite('VP-7', () => {
      testProduct('./test/models/fama/VM-3.gfm.json', ['A'], false);
    });

    suite('VP-8', () => {
      testProduct('./test/models/fama/VM-4.gfm.json', ['A', 'B'], true);
    });

    suite('VP-9', () => {
      testProduct('./test/models/fama/VM-4.gfm.json', ['A'], false);
    });

    suite('VP-10', () => {
      testProduct('./test/models/fama/VM-4.gfm.json', ['A', 'B', 'C'], false);
    });

    suite('VP-11', () => {
      testProduct('./test/models/fama/VM-5.gfm.json', ['A'], true);
    });

    suite('VP-12', () => {
      testProduct('./test/models/fama/VM-5.gfm.json', ['A', 'B', 'C'], true);
    });

    suite('VP-13', () => {
      testProduct('./test/models/fama/VM-6.gfm.json', ['A'], true);
    });

    suite('VP-14', () => {
      testProduct('./test/models/fama/VM-6.gfm.json', ['A', 'C'], true);
    });

    suite('VP-15', () => {
      testProduct('./test/models/fama/VM-6.gfm.json', ['A', 'B', 'C'], false);
    });

    suite('VP-16', () => {
      testProduct('./test/models/fama/VM-7.gfm.json', ['A', 'B'], true);
    });

    suite('VP-17', () => {
      testProduct('./test/models/fama/VM-7.gfm.json', ['A', 'B', 'C', 'D', 'E'], true);
    });

    suite('VP-18', () => {
      testProduct('./test/models/fama/VM-7.gfm.json', ['A'], false);
    });

    // VP-19 - VP-25 cannot pass because the set of features differs due to emulation of unsupported type-mixed feature children.
    /* suite("VP-19", () => {
      testProduct("./test/models/fama/VM-8.gfm.json", ["A", "B", "C", "F"], true);
    });

    suite("VP-20", () => {
      testProduct("./test/models/fama/VM-8.gfm.json", ["A", "B", "C", "D", "E", "F", "G"], true);
    });

    suite("VP-21", () => {
      testProduct("./test/models/fama/VM-8.gfm.json", ["A", "B", "C"], false);
    });

    suite("VP-22", () => {
      testProduct("./test/models/fama/VM-9.gfm.json", ["A", "B", "D", "E"], true);
    });

    suite("VP-23", () => {
      testProduct("./test/models/fama/VM-9.gfm.json", ["A", "B", "C", "E", "G"], true);
    });

    suite("VP-24", () => {
      testProduct("./test/models/fama/VM-9.gfm.json", ["A", "B", "F"], false);
    });

    suite("VP-25", () => {
      testProduct("./test/models/fama/VM-9.gfm.json", ["A", "B", "C", "D", "E", "G"], false);
    }); */

    suite('VP-26', () => {
      testProduct('./test/models/fama/VM-10.gfm.json', ['A', 'B', 'C'], true);
    });

    suite('VP-27', () => {
      testProduct('./test/models/fama/VM-10.gfm.json', ['A', 'B'], false);
    });

    suite('VP-28', () => {
      testProduct('./test/models/fama/VM-11.gfm.json', ['A'], false);
    });

    // VP-29 - VP-39 cannot pass because the set of features differs due to emulation of unsupported type-mixed feature children.
    /* suite("VP-29", () => {
      testProduct("./test/models/fama/VM-12.gfm.json", ["A", "C"], true);
    });

    suite("VP-30", () => {
      testProduct("./test/models/fama/VM-12.gfm.json", ["A", "B", "C", "D", "E", "F", "G"], true);
    });

    suite("VP-31", () => {
      testProduct("./test/models/fama/VM-12.gfm.json", ["A"], false);
    });

    suite("VP-32", () => {
      testProduct("./test/models/fama/VM-13.gfm.json", ["A", "C"], true);
    });

    suite("VP-33", () => {
      testProduct("./test/models/fama/VM-13.gfm.json", ["A", "B", "D", "F", "G"], true);
    });

    suite("VP-34", () => {
      testProduct("./test/models/fama/VM-13.gfm.json", ["A"], false);
    });

    suite("VP-35", () => {
      testProduct("./test/models/fama/VM-13.gfm.json", ["A", "B", "D", "F", "E", "G"], false);
    });

    suite("VP-36", () => {
      testProduct("./test/models/fama/VM-14.gfm.json", ["A", "C", "D"], true);
    });

    suite("VP-37", () => {
      testProduct("./test/models/fama/VM-14.gfm.json", ["A", "B", "D", "E", "F", "G", "H"], true);
    });

    suite("VP-38", () => {
      testProduct("./test/models/fama/VM-14.gfm.json", ["A", "C"], false);
    });

    suite("VP-39", () => {
      testProduct("./test/models/fama/VM-14.gfm.json", ["A", "B", "D", "E", "F", "G", "H", "I"], false);
    }); */

    suite('VP-40', () => {
      testProduct('./test/models/fama/VM-15.gfm.json', ['A', 'C'], true);
    });

    suite('VP-41', () => {
      testProduct('./test/models/fama/VM-15.gfm.json', ['A', 'B', 'C'], true);
    });

    suite('VP-42', () => {
      testProduct('./test/models/fama/VM-15.gfm.json', ['A'], false);
    });

    suite('VP-43', () => {
      testProduct('./test/models/fama/VM-16.gfm.json', ['A', 'B'], true);
    });

    suite('VP-44', () => {
      testProduct('./test/models/fama/VM-16.gfm.json', ['A'], false);
    });

    suite('VP-45', () => {
      testProduct('./test/models/fama/VM-16.gfm.json', ['A', 'B', 'C'], false);
    });

    suite('VP-46', () => {
      testProduct('./test/models/fama/VM-17.gfm.json', ['A', 'C'], true);
    });

    suite('VP-47', () => {
      testProduct('./test/models/fama/VM-17.gfm.json', ['A'], false);
    });

    suite('VP-48', () => {
      testProduct('./test/models/fama/VM-17.gfm.json', ['A', 'B', 'C'], false);
    });

    suite('VP-49', () => {
      testProduct('./test/models/fama/VM-18.gfm.json', ['A', 'B'], true);
    });

    suite('VP-50', () => {
      testProduct('./test/models/fama/VM-18.gfm.json', ['A'], false);
    });

    suite('VP-51', () => {
      testProduct('./test/models/fama/VM-18.gfm.json', ['A', 'B', 'C'], false);
    });

    suite('VP-52', () => {
      testProduct('./test/models/fama/VM-19.gfm.json', ['A'], true);
    });

    suite('VP-53', () => {
      testProduct('./test/models/fama/VM-19.gfm.json', ['A', 'C'], true);
    });

    suite('VP-54', () => {
      testProduct('./test/models/fama/VM-19.gfm.json', ['A', 'B', 'C'], false);
    });

    suite('VP-55', () => {
      testProduct('./test/models/fama/VM-20.gfm.json', ['A', 'B', 'D'], true);
    });

    suite('VP-56', () => {
      testProduct('./test/models/fama/VM-20.gfm.json', ['A', 'B', 'C', 'E', 'F', 'G'], true);
    });

    suite('VP-57', () => {
      testProduct('./test/models/fama/VM-20.gfm.json', ['A', 'B'], false);
    });

    suite('VP-58', () => {
      testProduct('./test/models/fama/VM-20.gfm.json', ['A', 'B', 'C', 'D', 'E', 'F', 'G'], false);
    });

    suite('VP-59', () => {
      testProduct('./test/models/fama/VM-2.gfm.json', ['B'], false);
    });

    // VP-60 cannot pass because selecting a non-existent features shall decidedly
    // be indicated by an error in Glencoe (instead of a false value).
    /* suite("VP-60", () => {
      testProduct("./test/models/fama/VM-2.gfm.json", ["A", "H"], false);
    }); */

    suite('VP-61', () => {
      testProduct('./test/models/fama/VM-21.gfm.json', ['A', 'D', 'E'], false);
    });

    suite('VP-62', () => {
      testProduct('./test/models/fama/VM-24.gfm.json', ['A', 'B', 'E', 'G', 'H'], false);
    });

    suite('VP-63', () => {
      testProduct('./test/models/fama/VM-25.gfm.json', ['A', 'C', 'D'], false);
    });
  });

  suite('All Products', () => {
    // Glencoe does not support the enumeration of all products.
  });

  suite('Number of Products', () => {
    suite('NP-1', () => {
      testAnalysis('./test/models/fama/VM-1.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(1));
    });

    suite('NP-2', () => {
      testAnalysis('./test/models/fama/VM-2.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(2));
    });

    suite('NP-3', () => {
      testAnalysis('./test/models/fama/VM-3.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(3));
    });

    suite('NP-4', () => {
      testAnalysis('./test/models/fama/VM-4.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(2));
    });

    suite('NP-5', () => {
      testAnalysis('./test/models/fama/VM-5.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(3));
    });

    suite('NP-6', () => {
      testAnalysis('./test/models/fama/VM-6.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(3));
    });

    suite('NP-7', () => {
      testAnalysis('./test/models/fama/VM-7.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(4));
    });

    suite('NP-8', () => {
      testAnalysis('./test/models/fama/VM-8.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(9));
    });

    suite('NP-9', () => {
      testAnalysis('./test/models/fama/VM-9.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(4));
    });

    suite('NP-10', () => {
      testAnalysis('./test/models/fama/VM-10.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(1));
    });

    suite('NP-11', () => {
      testAnalysis('./test/models/fama/VM-11.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(0));
    });

    suite('NP-12', () => {
      testAnalysis('./test/models/fama/VM-12.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(20));
    });

    suite('NP-13', () => {
      testAnalysis('./test/models/fama/VM-13.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(9));
    });

    suite('NP-14', () => {
      testAnalysis('./test/models/fama/VM-14.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(20));
    });

    suite('NP-15', () => {
      testAnalysis('./test/models/fama/VM-15.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(2));
    });

    suite('NP-16', () => {
      testAnalysis('./test/models/fama/VM-16.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(2));
    });

    suite('NP-17', () => {
      testAnalysis('./test/models/fama/VM-17.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(1));
    });

    suite('NP-18', () => {
      testAnalysis('./test/models/fama/VM-18.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(2));
    });

    suite('NP-19', () => {
      testAnalysis('./test/models/fama/VM-19.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(2));
    });

    suite('NP-20', () => {
      testAnalysis('./test/models/fama/VM-20.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(4));
    });

    suite('NP-21', () => {
      testAnalysis('./test/models/fama/VM-24.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(0));
    });
  });

  suite('Variability', () => {
    const variability = new glencoe.Variability();

    suite('V-1', () => {
      testMetric('./test/models/fama/VM-1.gfm.json', variability, 0.33);
    });

    suite('V-2', () => {
      testMetric('./test/models/fama/VM-2.gfm.json', variability, 0.66);
    });

    suite('V-3', () => {
      testMetric('./test/models/fama/VM-3.gfm.json', variability, 0.42);
    });

    suite('V-4', () => {
      testMetric('./test/models/fama/VM-4.gfm.json', variability, 0.28);
    });

    suite('V-5', () => {
      testMetric('./test/models/fama/VM-5.gfm.json', variability, 0.42);
    });

    suite('V-6', () => {
      testMetric('./test/models/fama/VM-6.gfm.json', variability, 0.42);
    });

    suite('V-7', () => {
      testMetric('./test/models/fama/VM-7.gfm.json', variability, 0.12);
    });

    // V-8 and V-9 cannot pass because the number of features differs due to emulation of unsupported type-mixed feature children.
    /* suite("V-8", () => {
      testProduct("./test/models/fama/VM-8.gfm.json", variability, 0.07);
    });

    suite("V-9", () => {
      testProduct("./test/models/fama/VM-9.gfm.json", variability, 0.03);
    }); */

    suite('V-10', () => {
      testMetric('./test/models/fama/VM-10.gfm.json', variability, 0.14);
    });

    suite('V-11', () => {
      testMetric('./test/models/fama/VM-11.gfm.json', variability, 0);
    });

    // V-12 - V-14 cannot pass because the number of features differs due to emulation of unsupported type-mixed feature children.
    /* suite("V-12", () => {
      testProduct("./test/models/fama/VM-12.gfm.json", variability, 0.15);
    });

    suite("V-13", () => {
      testProduct("./test/models/fama/VM-13.gfm.json", variability, 0.07);
    });

    suite("V-14", () => {
      testProduct("./test/models/fama/VM-14.gfm.json", variability, 0.03);
    }); */

    suite('V-15', () => {
      testMetric('./test/models/fama/VM-15.gfm.json', variability, 0.28);
    });

    suite('V-16', () => {
      testMetric('./test/models/fama/VM-16.gfm.json', variability, 0.28);
    });

    suite('V-17', () => {
      testMetric('./test/models/fama/VM-17.gfm.json', variability, 0.14);
    });

    suite('V-18', () => {
      testMetric('./test/models/fama/VM-18.gfm.json', variability, 0.28);
    });

    suite('V-19', () => {
      testMetric('./test/models/fama/VM-19.gfm.json', variability, 0.28);
    });

    suite('V-20', () => {
      testMetric('./test/models/fama/VM-20.gfm.json', variability, 0.03);
    });

    suite('V-21', () => {
      testMetric('./test/models/fama/VM-24.gfm.json', variability, 0);
    });
  });

  suite('Commonality', () => {
    const commonality = new glencoe.Commonality();

    suite('C-1', () => {
      testMetric('./test/models/fama/VM-1.gfm.json', commonality, 'B', 1);
    });

    suite('C-2', () => {
      testMetric('./test/models/fama/VM-2.gfm.json', commonality, 'B', 0.5);
    });

    suite('C-3', () => {
      testMetric('./test/models/fama/VM-3.gfm.json', commonality, 'B', 0.66);
    });

    suite('C-4', () => {
      testMetric('./test/models/fama/VM-4.gfm.json', commonality, 'B', 0.5);
    });

    suite('C-5', () => {
      testMetric('./test/models/fama/VM-5.gfm.json', commonality, 'B', 0.33);
    });

    suite('C-6', () => {
      testMetric('./test/models/fama/VM-5.gfm.json', commonality, 'C', 0.66);
    });

    suite('C-7', () => {
      testMetric('./test/models/fama/VM-6.gfm.json', commonality, 'B', 0.33);
    });

    suite('C-8', () => {
      testMetric('./test/models/fama/VM-7.gfm.json', commonality, 'E', 0.5);
    });

    suite('C-9', () => {
      testMetric('./test/models/fama/VM-7.gfm.json', commonality, 'B', 1);
    });

    suite('C-10', () => {
      testMetric('./test/models/fama/VM-8.gfm.json', commonality, 'F', 0.66);
    });

    suite('C-11', () => {
      testMetric('./test/models/fama/VM-8.gfm.json', commonality, 'B', 1);
    });

    suite('C-12', () => {
      testMetric('./test/models/fama/VM-9.gfm.json', commonality, 'G', 0.5);
    });

    suite('C-13', () => {
      testMetric('./test/models/fama/VM-9.gfm.json', commonality, 'B', 1);
    });

    suite('C-14', () => {
      testMetric('./test/models/fama/VM-10.gfm.json', commonality, 'B', 1);
    });

    suite('C-15', () => {
      testMetric('./test/models/fama/VM-11.gfm.json', commonality, 'B', 0);
    });

    suite('C-16', () => {
      testMetric('./test/models/fama/VM-12.gfm.json', commonality, 'G', 0.4);
    });

    suite('C-17', () => {
      testMetric('./test/models/fama/VM-12.gfm.json', commonality, 'C', 0.8);
    });

    suite('C-18', () => {
      testMetric('./test/models/fama/VM-13.gfm.json', commonality, 'E', 0.33);
    });

    suite('C-19', () => {
      testMetric('./test/models/fama/VM-13.gfm.json', commonality, 'D', 0.66);
    });

    suite('C-20', () => {
      testMetric('./test/models/fama/VM-14.gfm.json', commonality, 'C', 0.25);
    });

    suite('C-21', () => {
      testMetric('./test/models/fama/VM-14.gfm.json', commonality, 'E', 0.8);
    });

    suite('C-22', () => {
      testMetric('./test/models/fama/VM-15.gfm.json', commonality, 'B', 0.5);
    });

    suite('C-23', () => {
      testMetric('./test/models/fama/VM-15.gfm.json', commonality, 'C', 1);
    });

    suite('C-24', () => {
      testMetric('./test/models/fama/VM-16.gfm.json', commonality, 'C', 0.5);
    });

    suite('C-25', () => {
      testMetric('./test/models/fama/VM-17.gfm.json', commonality, 'B', 0);
    });

    suite('C-26', () => {
      testMetric('./test/models/fama/VM-17.gfm.json', commonality, 'C', 1);
    });

    suite('C-27', () => {
      testMetric('./test/models/fama/VM-18.gfm.json', commonality, 'B', 0.5);
    });

    suite('C-28', () => {
      testMetric('./test/models/fama/VM-19.gfm.json', commonality, 'B', 0);
    });

    suite('C-29', () => {
      testMetric('./test/models/fama/VM-19.gfm.json', commonality, 'C', 0.5);
    });

    suite('C-30', () => {
      testMetric('./test/models/fama/VM-20.gfm.json', commonality, 'G', 0.25);
    });

    suite('C-31', () => {
      testMetric('./test/models/fama/VM-20.gfm.json', commonality, 'B', 1);
    });

    // C-32 cannot pass because evaluating a metric's value for a non-existent feature
    // shall decidedly be indicated by a null value in Glencoe (instead of a 0 value).
    /* suite("C-32", () => {
      testMetric("./test/models/fama/VM-2.gfm.json", commonality, "C", 0);
    }); */

    suite('C-33', () => {
      testMetric('./test/models/fama/VM-24.gfm.json', commonality, 'A', 0);

      testMetric('./test/models/fama/VM-24.gfm.json', commonality, 'B', 0);

      testMetric('./test/models/fama/VM-24.gfm.json', commonality, 'C', 0);

      testMetric('./test/models/fama/VM-24.gfm.json', commonality, 'D', 0);

      testMetric('./test/models/fama/VM-24.gfm.json', commonality, 'E', 0);

      testMetric('./test/models/fama/VM-24.gfm.json', commonality, 'F', 0);

      testMetric('./test/models/fama/VM-24.gfm.json', commonality, 'G', 0);

      testMetric('./test/models/fama/VM-24.gfm.json', commonality, 'H', 0);
    });
  });

  suite('Dead Features', () => {
    suite('DF-1', () => {
      testAnalysis('./test/models/fama/DF-1.gfm.json', Analysis.DEADFEATURES, ['D']);
    });

    suite('DF-2', () => {
      testAnalysis('./test/models/fama/DF-2.gfm.json', Analysis.DEADFEATURES, ['E']);
    });

    suite('DF-3', () => {
      testAnalysis('./test/models/fama/DF-3.gfm.json', Analysis.DEADFEATURES, ['D']);
    });

    suite('DF-4', () => {
      testAnalysis('./test/models/fama/DF-4.gfm.json', Analysis.DEADFEATURES, ['C']);
    });

    suite('DF-5', () => {
      testAnalysis('./test/models/fama/DF-5.gfm.json', Analysis.DEADFEATURES, ['A', 'B', 'C']);
    });

    suite('DF-6', () => {
      testAnalysis('./test/models/fama/DF-6.gfm.json', Analysis.DEADFEATURES, ['B']);
    });

    suite('DF-7', () => {
      testAnalysis('./test/models/fama/DF-7.gfm.json', Analysis.DEADFEATURES, ['A', 'B']);
    });

    suite('DF-8', () => {
      testAnalysis('./test/models/fama/DF-8.gfm.json', Analysis.DEADFEATURES, ['B']);
    });

    suite('DF-9', () => {
      testAnalysis('./test/models/fama/DF-9.gfm.json', Analysis.DEADFEATURES, ['E']);
    });
  });
});

function testAnalysis (gfmFile, analysisId, expected) {
  const importer = new glencoe.GFMImporter();

  importer.once(glencoe.Importer.COMPLETE, () => {
    const featureModel = importer.getModels().values().next().value;

    for (const solverId of Utils.SOLVERS) {
      test(`Request to ${solverId} should return expected result for analysis ${analysisId}`, async () => {
        const output = await SolverFarm.executeAnalysis(solverId, analysisId, featureModel.getId(), featureModel.getFormulae());
        assert.deepStrictEqual(output.result, expected);
      });
    }
  });

  importer.import(fs.readFileSync(gfmFile));
}

function testProduct (gfmFile, selectedFeatures, expected) {
  const importer = new glencoe.GFMImporter();

  importer.once(glencoe.Importer.COMPLETE, () => {
    const featureModel = importer.getModels().values().next().value;

    const featureIds = Array.from(featureModel.getFeatures().keys());
    for (const featureId of selectedFeatures) {
      if (!featureIds.includes(featureId)) {
        throw new Error('Unknown feature');
      }
    }

    const conjectureId = generateUniqueID();
    const conjectureTerm = new NotTerm(new AndTerm(featureIds.map(featureId => {
      let featureTerm = new FeatureTerm(featureModel.getFeature(featureId));
      if (!selectedFeatures.includes(featureId)) {
        featureTerm = new NotTerm(featureTerm);
      }
      return featureTerm;
    })));
    featureModel.addConjecture(new Conjecture(conjectureId, conjectureTerm));

    for (const solverId of Utils.SOLVERS) {
      test(`Request to ${solverId} should return expected result for a conjecture that checks the buildability of a product`, async () => {
        const output = await SolverFarm.executeAnalysis(solverId, Analysis.CONJECTURES, featureModel.getId(), featureModel.getFormulae());
        assert.strictEqual(!output.result.includes(conjectureId), expected);
      });
    }
  });

  importer.import(fs.readFileSync(gfmFile));
}

function testMetric (gfmFile, metric, ...args) {
  const EPSILON = 0.01;

  if (args.length === 0) {
    throw new Error('Missing argument');
  } else if (args.length > 2) {
    throw new Error('Too many arguments');
  }

  const featureId = args.length === 2 ? args[0] : null;
  const expected = args.at(-1);

  let analysisId = null;
  if (metric instanceof glencoe.Variability) {
    analysisId = Analysis.POSSIBLECONFIGURATIONS;
  } else if (metric instanceof glencoe.Commonality) {
    analysisId = Analysis.COMMONALITIES;
  } else {
    throw new TypeError('Unsupported metric');
  }

  const importer = new glencoe.GFMImporter();

  importer.once(glencoe.Importer.COMPLETE, () => {
    const featureModel = importer.getModels().values().next().value;

    for (const solverId of Utils.SOLVERS) {
      test(`Metric ${metric.getName()} should return expected value`, async () => {
        const output = await SolverFarm.executeAnalysis(solverId, analysisId, featureModel.getId(), featureModel.getFormulae());

        metric.setModel(featureModel);
        if (featureId) {
          metric.setFeature(featureModel.getFeature(featureId));
        }

        switch (analysisId) {
          case Analysis.CONSISTENCY:
            featureModel.setIsConsistent(output.result);
            break;
          case Analysis.COMMONFEATURES:
            featureModel.setCommonFeatures(output.result);
            break;
          case Analysis.UNIQUEFEATURES:
            featureModel.setUniqueFeatures(output.result);
            break;
          case Analysis.DEADFEATURES:
            featureModel.setDeadFeatures(output.result);
            break;
          case Analysis.COMMONALITIES:
            featureModel.setCommonalities(output.result);
            break;
          case Analysis.CONJECTURES:
            for (const conjecture of featureModel.getConjectures()) {
              conjecture.setStatus(output.result.includes(conjecture.getId()));
            }
            break;
          case Analysis.POSSIBLECONFIGURATIONS:
            featureModel.setPossibleConfigurations(new BigNumber(output.result));
            break;
          case Analysis.ATOMICSETS:
            featureModel.setAtomicSets(output.result);
            break;
        }

        if (metric instanceof glencoe.Variability) {
          const delta = metric.getValue().minus(expected).abs();
          assert.ok(delta.isLessThanOrEqualTo(EPSILON), delta);
        } else if (metric instanceof glencoe.Commonality) {
          const delta = Math.abs(metric.getValue() - expected);
          assert.ok(delta <= EPSILON, delta);
        }
      });
    }
  });

  importer.import(fs.readFileSync(gfmFile));
}
