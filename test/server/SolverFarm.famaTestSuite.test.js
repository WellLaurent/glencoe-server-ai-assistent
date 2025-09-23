const { suite } = require('node:test');

const BigNumber = require('bignumber.js');

const glencoe = require('../../src/lib/glencoe-lib');
const Analysis = glencoe.Analysis;

const SolverFarm = require('../../src/server/solver/SolverFarm');
const Utils = require('../Utils');

const License = require('../../src/server/License');
License.disable();

suite('FaMa Test Suite v1.2', { timeout: SolverFarm.TIMEOUT * 1.1 }, function () {
  suite('Void Feature Model', () => {
    suite('VM-1', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-1.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-2', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-2.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-3', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-3.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-4', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-4.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-5', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-5.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-6', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-6.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-7', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-7.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-8', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-8.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-9', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-9.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-10', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-10.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-11', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-11.gfm.json', Analysis.CONSISTENCY, false);
    });

    suite('VM-12', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-12.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-13', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-13.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-14', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-14.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-15', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-15.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-16', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-16.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-17', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-17.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-18', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-18.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-19', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-19.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-20', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-20.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-21', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-21.gfm.json', Analysis.CONSISTENCY, false);
    });

    suite('VM-22', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-22.gfm.json', Analysis.CONSISTENCY, true);
    });

    suite('VM-23', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-23.gfm.json', Analysis.CONSISTENCY, false);
    });

    suite('VM-24', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-24.gfm.json', Analysis.CONSISTENCY, false);
    });
  });

  suite('Valid Product', () => {
    suite('VP-1', () => {
      Utils.fama.testProduct('./test/models/fama/VM-1.gfm.json', ['A', 'B'], true);
    });

    suite('VP-2', () => {
      Utils.fama.testProduct('./test/models/fama/VM-1.gfm.json', ['A'], false);
    });

    suite('VP-3', () => {
      Utils.fama.testProduct('./test/models/fama/VM-2.gfm.json', ['A'], true);
    });

    suite('VP-4', () => {
      Utils.fama.testProduct('./test/models/fama/VM-2.gfm.json', ['A', 'B'], true);
    });

    suite('VP-5', () => {
      Utils.fama.testProduct('./test/models/fama/VM-3.gfm.json', ['A', 'B'], true);
    });

    suite('VP-6', () => {
      Utils.fama.testProduct('./test/models/fama/VM-3.gfm.json', ['A', 'B', 'C'], true);
    });

    suite('VP-7', () => {
      Utils.fama.testProduct('./test/models/fama/VM-3.gfm.json', ['A'], false);
    });

    suite('VP-8', () => {
      Utils.fama.testProduct('./test/models/fama/VM-4.gfm.json', ['A', 'B'], true);
    });

    suite('VP-9', () => {
      Utils.fama.testProduct('./test/models/fama/VM-4.gfm.json', ['A'], false);
    });

    suite('VP-10', () => {
      Utils.fama.testProduct('./test/models/fama/VM-4.gfm.json', ['A', 'B', 'C'], false);
    });

    suite('VP-11', () => {
      Utils.fama.testProduct('./test/models/fama/VM-5.gfm.json', ['A'], true);
    });

    suite('VP-12', () => {
      Utils.fama.testProduct('./test/models/fama/VM-5.gfm.json', ['A', 'B', 'C'], true);
    });

    suite('VP-13', () => {
      Utils.fama.testProduct('./test/models/fama/VM-6.gfm.json', ['A'], true);
    });

    suite('VP-14', () => {
      Utils.fama.testProduct('./test/models/fama/VM-6.gfm.json', ['A', 'C'], true);
    });

    suite('VP-15', () => {
      Utils.fama.testProduct('./test/models/fama/VM-6.gfm.json', ['A', 'B', 'C'], false);
    });

    suite('VP-16', () => {
      Utils.fama.testProduct('./test/models/fama/VM-7.gfm.json', ['A', 'B'], true);
    });

    suite('VP-17', () => {
      Utils.fama.testProduct('./test/models/fama/VM-7.gfm.json', ['A', 'B', 'C', 'D', 'E'], true);
    });

    suite('VP-18', () => {
      Utils.fama.testProduct('./test/models/fama/VM-7.gfm.json', ['A'], false);
    });

    // VP-19 - VP-25 cannot pass because the set of features differs due to emulation of unsupported type-mixed feature children.
    /* suite("VP-19", () => {
      Utils.fama.testProduct("./test/models/fama/VM-8.gfm.json", ["A", "B", "C", "F"], true);
    });

    suite("VP-20", () => {
      Utils.fama.testProduct("./test/models/fama/VM-8.gfm.json", ["A", "B", "C", "D", "E", "F", "G"], true);
    });

    suite("VP-21", () => {
      Utils.fama.testProduct("./test/models/fama/VM-8.gfm.json", ["A", "B", "C"], false);
    });

    suite("VP-22", () => {
      Utils.fama.testProduct("./test/models/fama/VM-9.gfm.json", ["A", "B", "D", "E"], true);
    });

    suite("VP-23", () => {
      Utils.fama.testProduct("./test/models/fama/VM-9.gfm.json", ["A", "B", "C", "E", "G"], true);
    });

    suite("VP-24", () => {
      Utils.fama.testProduct("./test/models/fama/VM-9.gfm.json", ["A", "B", "F"], false);
    });

    suite("VP-25", () => {
      Utils.fama.testProduct("./test/models/fama/VM-9.gfm.json", ["A", "B", "C", "D", "E", "G"], false);
    }); */

    suite('VP-26', () => {
      Utils.fama.testProduct('./test/models/fama/VM-10.gfm.json', ['A', 'B', 'C'], true);
    });

    suite('VP-27', () => {
      Utils.fama.testProduct('./test/models/fama/VM-10.gfm.json', ['A', 'B'], false);
    });

    suite('VP-28', () => {
      Utils.fama.testProduct('./test/models/fama/VM-11.gfm.json', ['A'], false);
    });

    // VP-29 - VP-39 cannot pass because the set of features differs due to emulation of unsupported type-mixed feature children.
    /* suite("VP-29", () => {
      Utils.fama.testProduct("./test/models/fama/VM-12.gfm.json", ["A", "C"], true);
    });

    suite("VP-30", () => {
      Utils.fama.testProduct("./test/models/fama/VM-12.gfm.json", ["A", "B", "C", "D", "E", "F", "G"], true);
    });

    suite("VP-31", () => {
      Utils.fama.testProduct("./test/models/fama/VM-12.gfm.json", ["A"], false);
    });

    suite("VP-32", () => {
      Utils.fama.testProduct("./test/models/fama/VM-13.gfm.json", ["A", "C"], true);
    });

    suite("VP-33", () => {
      Utils.fama.testProduct("./test/models/fama/VM-13.gfm.json", ["A", "B", "D", "F", "G"], true);
    });

    suite("VP-34", () => {
      Utils.fama.testProduct("./test/models/fama/VM-13.gfm.json", ["A"], false);
    });

    suite("VP-35", () => {
      Utils.fama.testProduct("./test/models/fama/VM-13.gfm.json", ["A", "B", "D", "F", "E", "G"], false);
    });

    suite("VP-36", () => {
      Utils.fama.testProduct("./test/models/fama/VM-14.gfm.json", ["A", "C", "D"], true);
    });

    suite("VP-37", () => {
      Utils.fama.testProduct("./test/models/fama/VM-14.gfm.json", ["A", "B", "D", "E", "F", "G", "H"], true);
    });

    suite("VP-38", () => {
      Utils.fama.testProduct("./test/models/fama/VM-14.gfm.json", ["A", "C"], false);
    });

    suite("VP-39", () => {
      Utils.fama.testProduct("./test/models/fama/VM-14.gfm.json", ["A", "B", "D", "E", "F", "G", "H", "I"], false);
    }); */

    suite('VP-40', () => {
      Utils.fama.testProduct('./test/models/fama/VM-15.gfm.json', ['A', 'C'], true);
    });

    suite('VP-41', () => {
      Utils.fama.testProduct('./test/models/fama/VM-15.gfm.json', ['A', 'B', 'C'], true);
    });

    suite('VP-42', () => {
      Utils.fama.testProduct('./test/models/fama/VM-15.gfm.json', ['A'], false);
    });

    suite('VP-43', () => {
      Utils.fama.testProduct('./test/models/fama/VM-16.gfm.json', ['A', 'B'], true);
    });

    suite('VP-44', () => {
      Utils.fama.testProduct('./test/models/fama/VM-16.gfm.json', ['A'], false);
    });

    suite('VP-45', () => {
      Utils.fama.testProduct('./test/models/fama/VM-16.gfm.json', ['A', 'B', 'C'], false);
    });

    suite('VP-46', () => {
      Utils.fama.testProduct('./test/models/fama/VM-17.gfm.json', ['A', 'C'], true);
    });

    suite('VP-47', () => {
      Utils.fama.testProduct('./test/models/fama/VM-17.gfm.json', ['A'], false);
    });

    suite('VP-48', () => {
      Utils.fama.testProduct('./test/models/fama/VM-17.gfm.json', ['A', 'B', 'C'], false);
    });

    suite('VP-49', () => {
      Utils.fama.testProduct('./test/models/fama/VM-18.gfm.json', ['A', 'B'], true);
    });

    suite('VP-50', () => {
      Utils.fama.testProduct('./test/models/fama/VM-18.gfm.json', ['A'], false);
    });

    suite('VP-51', () => {
      Utils.fama.testProduct('./test/models/fama/VM-18.gfm.json', ['A', 'B', 'C'], false);
    });

    suite('VP-52', () => {
      Utils.fama.testProduct('./test/models/fama/VM-19.gfm.json', ['A'], true);
    });

    suite('VP-53', () => {
      Utils.fama.testProduct('./test/models/fama/VM-19.gfm.json', ['A', 'C'], true);
    });

    suite('VP-54', () => {
      Utils.fama.testProduct('./test/models/fama/VM-19.gfm.json', ['A', 'B', 'C'], false);
    });

    suite('VP-55', () => {
      Utils.fama.testProduct('./test/models/fama/VM-20.gfm.json', ['A', 'B', 'D'], true);
    });

    suite('VP-56', () => {
      Utils.fama.testProduct('./test/models/fama/VM-20.gfm.json', ['A', 'B', 'C', 'E', 'F', 'G'], true);
    });

    suite('VP-57', () => {
      Utils.fama.testProduct('./test/models/fama/VM-20.gfm.json', ['A', 'B'], false);
    });

    suite('VP-58', () => {
      Utils.fama.testProduct('./test/models/fama/VM-20.gfm.json', ['A', 'B', 'C', 'D', 'E', 'F', 'G'], false);
    });

    suite('VP-59', () => {
      Utils.fama.testProduct('./test/models/fama/VM-2.gfm.json', ['B'], false);
    });

    // VP-60 cannot pass because selecting a non-existent features shall decidedly
    // be indicated by an error in Glencoe (instead of a false value).
    /* suite("VP-60", () => {
      Utils.fama.testProduct("./test/models/fama/VM-2.gfm.json", ["A", "H"], false);
    }); */

    suite('VP-61', () => {
      Utils.fama.testProduct('./test/models/fama/VM-21.gfm.json', ['A', 'D', 'E'], false);
    });

    suite('VP-62', () => {
      Utils.fama.testProduct('./test/models/fama/VM-24.gfm.json', ['A', 'B', 'E', 'G', 'H'], false);
    });

    suite('VP-63', () => {
      Utils.fama.testProduct('./test/models/fama/VM-25.gfm.json', ['A', 'C', 'D'], false);
    });
  });

  suite('All Products', () => {
    // Glencoe does not support the enumeration of all products.
  });

  suite('Number of Products', () => {
    suite('NP-1', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-1.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(1));
    });

    suite('NP-2', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-2.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(2));
    });

    suite('NP-3', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-3.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(3));
    });

    suite('NP-4', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-4.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(2));
    });

    suite('NP-5', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-5.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(3));
    });

    suite('NP-6', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-6.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(3));
    });

    suite('NP-7', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-7.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(4));
    });

    suite('NP-8', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-8.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(9));
    });

    suite('NP-9', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-9.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(4));
    });

    suite('NP-10', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-10.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(1));
    });

    suite('NP-11', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-11.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(0));
    });

    suite('NP-12', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-12.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(20));
    });

    suite('NP-13', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-13.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(9));
    });

    suite('NP-14', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-14.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(20));
    });

    suite('NP-15', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-15.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(2));
    });

    suite('NP-16', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-16.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(2));
    });

    suite('NP-17', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-17.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(1));
    });

    suite('NP-18', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-18.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(2));
    });

    suite('NP-19', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-19.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(2));
    });

    suite('NP-20', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-20.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(4));
    });

    suite('NP-21', () => {
      Utils.fama.testAnalysis('./test/models/fama/VM-24.gfm.json', Analysis.POSSIBLECONFIGURATIONS, new BigNumber(0));
    });
  });

  suite('Variability', () => {
    const variability = new glencoe.Variability();

    suite('V-1', () => {
      Utils.fama.testMetric('./test/models/fama/VM-1.gfm.json', variability, 0.33);
    });

    suite('V-2', () => {
      Utils.fama.testMetric('./test/models/fama/VM-2.gfm.json', variability, 0.66);
    });

    suite('V-3', () => {
      Utils.fama.testMetric('./test/models/fama/VM-3.gfm.json', variability, 0.42);
    });

    suite('V-4', () => {
      Utils.fama.testMetric('./test/models/fama/VM-4.gfm.json', variability, 0.28);
    });

    suite('V-5', () => {
      Utils.fama.testMetric('./test/models/fama/VM-5.gfm.json', variability, 0.42);
    });

    suite('V-6', () => {
      Utils.fama.testMetric('./test/models/fama/VM-6.gfm.json', variability, 0.42);
    });

    suite('V-7', () => {
      Utils.fama.testMetric('./test/models/fama/VM-7.gfm.json', variability, 0.12);
    });

    // V-8 and V-9 cannot pass because the number of features differs due to emulation of unsupported type-mixed feature children.
    /* suite("V-8", () => {
      Utils.fama.testProduct("./test/models/fama/VM-8.gfm.json", variability, 0.07);
    });

    suite("V-9", () => {
      Utils.fama.testProduct("./test/models/fama/VM-9.gfm.json", variability, 0.03);
    }); */

    suite('V-10', () => {
      Utils.fama.testMetric('./test/models/fama/VM-10.gfm.json', variability, 0.14);
    });

    suite('V-11', () => {
      Utils.fama.testMetric('./test/models/fama/VM-11.gfm.json', variability, 0);
    });

    // V-12 - V-14 cannot pass because the number of features differs due to emulation of unsupported type-mixed feature children.
    /* suite("V-12", () => {
      Utils.fama.testProduct("./test/models/fama/VM-12.gfm.json", variability, 0.15);
    });

    suite("V-13", () => {
      Utils.fama.testProduct("./test/models/fama/VM-13.gfm.json", variability, 0.07);
    });

    suite("V-14", () => {
      Utils.fama.testProduct("./test/models/fama/VM-14.gfm.json", variability, 0.03);
    }); */

    suite('V-15', () => {
      Utils.fama.testMetric('./test/models/fama/VM-15.gfm.json', variability, 0.28);
    });

    suite('V-16', () => {
      Utils.fama.testMetric('./test/models/fama/VM-16.gfm.json', variability, 0.28);
    });

    suite('V-17', () => {
      Utils.fama.testMetric('./test/models/fama/VM-17.gfm.json', variability, 0.14);
    });

    suite('V-18', () => {
      Utils.fama.testMetric('./test/models/fama/VM-18.gfm.json', variability, 0.28);
    });

    suite('V-19', () => {
      Utils.fama.testMetric('./test/models/fama/VM-19.gfm.json', variability, 0.28);
    });

    suite('V-20', () => {
      Utils.fama.testMetric('./test/models/fama/VM-20.gfm.json', variability, 0.03);
    });

    suite('V-21', () => {
      Utils.fama.testMetric('./test/models/fama/VM-24.gfm.json', variability, 0);
    });
  });

  suite('Commonality', () => {
    const commonality = new glencoe.Commonality();

    suite('C-1', () => {
      Utils.fama.testMetric('./test/models/fama/VM-1.gfm.json', commonality, 'B', 1);
    });

    suite('C-2', () => {
      Utils.fama.testMetric('./test/models/fama/VM-2.gfm.json', commonality, 'B', 0.5);
    });

    suite('C-3', () => {
      Utils.fama.testMetric('./test/models/fama/VM-3.gfm.json', commonality, 'B', 0.66);
    });

    suite('C-4', () => {
      Utils.fama.testMetric('./test/models/fama/VM-4.gfm.json', commonality, 'B', 0.5);
    });

    suite('C-5', () => {
      Utils.fama.testMetric('./test/models/fama/VM-5.gfm.json', commonality, 'B', 0.33);
    });

    suite('C-6', () => {
      Utils.fama.testMetric('./test/models/fama/VM-5.gfm.json', commonality, 'C', 0.66);
    });

    suite('C-7', () => {
      Utils.fama.testMetric('./test/models/fama/VM-6.gfm.json', commonality, 'B', 0.33);
    });

    suite('C-8', () => {
      Utils.fama.testMetric('./test/models/fama/VM-7.gfm.json', commonality, 'E', 0.5);
    });

    suite('C-9', () => {
      Utils.fama.testMetric('./test/models/fama/VM-7.gfm.json', commonality, 'B', 1);
    });

    suite('C-10', () => {
      Utils.fama.testMetric('./test/models/fama/VM-8.gfm.json', commonality, 'F', 0.66);
    });

    suite('C-11', () => {
      Utils.fama.testMetric('./test/models/fama/VM-8.gfm.json', commonality, 'B', 1);
    });

    suite('C-12', () => {
      Utils.fama.testMetric('./test/models/fama/VM-9.gfm.json', commonality, 'G', 0.5);
    });

    suite('C-13', () => {
      Utils.fama.testMetric('./test/models/fama/VM-9.gfm.json', commonality, 'B', 1);
    });

    suite('C-14', () => {
      Utils.fama.testMetric('./test/models/fama/VM-10.gfm.json', commonality, 'B', 1);
    });

    suite('C-15', () => {
      Utils.fama.testMetric('./test/models/fama/VM-11.gfm.json', commonality, 'B', 0);
    });

    suite('C-16', () => {
      Utils.fama.testMetric('./test/models/fama/VM-12.gfm.json', commonality, 'G', 0.4);
    });

    suite('C-17', () => {
      Utils.fama.testMetric('./test/models/fama/VM-12.gfm.json', commonality, 'C', 0.8);
    });

    suite('C-18', () => {
      Utils.fama.testMetric('./test/models/fama/VM-13.gfm.json', commonality, 'E', 0.33);
    });

    suite('C-19', () => {
      Utils.fama.testMetric('./test/models/fama/VM-13.gfm.json', commonality, 'D', 0.66);
    });

    suite('C-20', () => {
      Utils.fama.testMetric('./test/models/fama/VM-14.gfm.json', commonality, 'C', 0.25);
    });

    suite('C-21', () => {
      Utils.fama.testMetric('./test/models/fama/VM-14.gfm.json', commonality, 'E', 0.8);
    });

    suite('C-22', () => {
      Utils.fama.testMetric('./test/models/fama/VM-15.gfm.json', commonality, 'B', 0.5);
    });

    suite('C-23', () => {
      Utils.fama.testMetric('./test/models/fama/VM-15.gfm.json', commonality, 'C', 1);
    });

    suite('C-24', () => {
      Utils.fama.testMetric('./test/models/fama/VM-16.gfm.json', commonality, 'C', 0.5);
    });

    suite('C-25', () => {
      Utils.fama.testMetric('./test/models/fama/VM-17.gfm.json', commonality, 'B', 0);
    });

    suite('C-26', () => {
      Utils.fama.testMetric('./test/models/fama/VM-17.gfm.json', commonality, 'C', 1);
    });

    suite('C-27', () => {
      Utils.fama.testMetric('./test/models/fama/VM-18.gfm.json', commonality, 'B', 0.5);
    });

    suite('C-28', () => {
      Utils.fama.testMetric('./test/models/fama/VM-19.gfm.json', commonality, 'B', 0);
    });

    suite('C-29', () => {
      Utils.fama.testMetric('./test/models/fama/VM-19.gfm.json', commonality, 'C', 0.5);
    });

    suite('C-30', () => {
      Utils.fama.testMetric('./test/models/fama/VM-20.gfm.json', commonality, 'G', 0.25);
    });

    suite('C-31', () => {
      Utils.fama.testMetric('./test/models/fama/VM-20.gfm.json', commonality, 'B', 1);
    });

    // C-32 cannot pass because evaluating a metric's value for a non-existent feature
    // shall decidedly be indicated by a null value in Glencoe (instead of a 0 value).
    /* suite("C-32", () => {
      Utils.fama.testMetric("./test/models/fama/VM-2.gfm.json", commonality, "C", 0);
    }); */

    suite('C-33', () => {
      Utils.fama.testMetric('./test/models/fama/VM-24.gfm.json', commonality, 'A', 0);

      Utils.fama.testMetric('./test/models/fama/VM-24.gfm.json', commonality, 'B', 0);

      Utils.fama.testMetric('./test/models/fama/VM-24.gfm.json', commonality, 'C', 0);

      Utils.fama.testMetric('./test/models/fama/VM-24.gfm.json', commonality, 'D', 0);

      Utils.fama.testMetric('./test/models/fama/VM-24.gfm.json', commonality, 'E', 0);

      Utils.fama.testMetric('./test/models/fama/VM-24.gfm.json', commonality, 'F', 0);

      Utils.fama.testMetric('./test/models/fama/VM-24.gfm.json', commonality, 'G', 0);

      Utils.fama.testMetric('./test/models/fama/VM-24.gfm.json', commonality, 'H', 0);
    });
  });

  suite('Dead Features', () => {
    suite('DF-1', () => {
      Utils.fama.testAnalysis('./test/models/fama/DF-1.gfm.json', Analysis.DEADFEATURES, ['D']);
    });

    suite('DF-2', () => {
      Utils.fama.testAnalysis('./test/models/fama/DF-2.gfm.json', Analysis.DEADFEATURES, ['E']);
    });

    suite('DF-3', () => {
      Utils.fama.testAnalysis('./test/models/fama/DF-3.gfm.json', Analysis.DEADFEATURES, ['D']);
    });

    suite('DF-4', () => {
      Utils.fama.testAnalysis('./test/models/fama/DF-4.gfm.json', Analysis.DEADFEATURES, ['C']);
    });

    suite('DF-5', () => {
      Utils.fama.testAnalysis('./test/models/fama/DF-5.gfm.json', Analysis.DEADFEATURES, ['A', 'B', 'C']);
    });

    suite('DF-6', () => {
      Utils.fama.testAnalysis('./test/models/fama/DF-6.gfm.json', Analysis.DEADFEATURES, ['B']);
    });

    suite('DF-7', () => {
      Utils.fama.testAnalysis('./test/models/fama/DF-7.gfm.json', Analysis.DEADFEATURES, ['A', 'B']);
    });

    suite('DF-8', () => {
      Utils.fama.testAnalysis('./test/models/fama/DF-8.gfm.json', Analysis.DEADFEATURES, ['B']);
    });

    suite('DF-9', () => {
      Utils.fama.testAnalysis('./test/models/fama/DF-9.gfm.json', Analysis.DEADFEATURES, ['E']);
    });
  });
});
