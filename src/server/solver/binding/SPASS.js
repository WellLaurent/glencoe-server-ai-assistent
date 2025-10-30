const glencoe = require('../../../lib/glencoe-lib');
const Analysis = glencoe.Analysis;
const Constraint = glencoe.Constraint;
const FormulaField = glencoe.FormulaField;
const ProofStepType = glencoe.ProofStepType;

const Solver = require('../Solver');

const CMD = 'SPASS';
const SAT_ARGS = [];
const SAT_PROOF_ARGS = SAT_ARGS.concat(['-DocProof']);
const CNF_ARGS = ['-Flotter'];
const CNF_NO_RENAMING_ARGS = CNF_ARGS.concat(['-CNFRenaming=0']);

class SPASS extends Solver {
  constructor (timeout = 20000) {
    super('SPASS', CMD);

    this.timeout = (timeout / 1000) * 1.1;

    this.addAnalysis(Analysis.CONSISTENCY, this.checkConsistency);
    this.addAnalysis(Analysis.CONJECTURES, this.checkConjectures);
    this.addAnalysis(Analysis.COMMONFEATURES, this.checkCommonFeatures);
    this.addAnalysis(Analysis.DEADFEATURES, this.checkDeadFeatures);
    this.addAnalysis(Analysis.ATOMICSETS, this.checkAtomicSets);
  }

  checkConsistency (formulae) {
    const spass = formulae[FormulaField.SPASS];
    if (!spass) {
      return Promise.reject(Solver.SPASS_NOT_FOUND);
    }

    return this.exec(spass, SAT_ARGS);
  }

  parseSAT (output) {
    const SAT = 'SPASS beiseite: Completion found.';
    const UNSAT = 'SPASS beiseite: Proof found.';

    if (output.includes(SAT)) {
      return true;
    } else if (output.includes(UNSAT)) {
      return false;
    } else {
      return super.parseSAT(output);
    }
  }

  checkConjectures (formulae) {
    const spass = formulae[FormulaField.SPASS];
    if (!spass) {
      return Promise.reject(Solver.SPASS_NOT_FOUND);
    }

    const conjectures = formulae[FormulaField.CONJECTURES];
    if (!conjectures) {
      return Promise.reject(Solver.CONJECTURES_NOT_FOUND);
    }

    const fileContents = this.getConjectureFileContents(spass, conjectures);

    return super.checkConjectures(Array.from(fileContents.values()), Array.from(fileContents.keys()), SAT_ARGS);
  }

  checkCommonFeatures (formulae) {
    return this.checkConjectureForEachVariable(formulae, Solver.VARIABLE_PLACEHOLDER);
  }

  checkDeadFeatures (formulae) {
    return this.checkConjectureForEachVariable(formulae, `not(${Solver.VARIABLE_PLACEHOLDER})`);
  }

  checkConjectureForEachVariable (formulae, conjectureTemplate) {
    const spass = formulae[FormulaField.SPASS];
    if (!spass) {
      return Promise.reject(Solver.SPASS_NOT_FOUND);
    }

    const variables = formulae[FormulaField.VARIABLES];
    if (!variables) {
      return Promise.reject(Solver.VARIABLES_NOT_FOUND);
    }

    return super.checkConjectureForEachVariable(spass, conjectureTemplate, variables, SAT_ARGS);
  }

  checkAtomicSets (formulae) {
    const spass = formulae[FormulaField.SPASS];
    if (!spass) {
      return Promise.reject(Solver.SPASS_NOT_FOUND);
    }

    const variables = formulae[FormulaField.VARIABLES];
    if (!variables) {
      return Promise.reject(Solver.VARIABLES_NOT_FOUND);
    }

    const fileContents = this.getEquivalentVariablesConjectureFileContents(spass, variables);

    return super.checkAtomicSets(Array.from(fileContents.values()), Array.from(fileContents.keys()), variables, SAT_ARGS);
  }

  getEquivalentVariablesConjectureFileContents (formula, variables) {
    const result = new Map();
    for (let i = 1, n = variables.length - 1; i < n; i++) { // 1-based SPASS predicate index -> variables[0] === null
      for (let j = i + 1; j <= n; j++) {
        result.set([i, j], this.getConjectureFileContent(formula, `equiv(${i},${j})`));
      }
    }
    return result;
  }

  getProof (formulae, conjecture) {
    const spass = formulae[FormulaField.SPASS];
    if (!spass) {
      return Promise.reject(Solver.SPASS_NOT_FOUND);
    }

    const fileContent = this.getConjectureFileContent(spass, conjecture);

    return this.exec(fileContent, SAT_PROOF_ARGS, this.parseProof);
  }

  getConjectureFileContent (spass, conjecture) {
    const FORMULA_PREFIX = 'formula(and(';

    const insertPos = spass.indexOf(FORMULA_PREFIX);
    return `${spass.substring(0, insertPos + FORMULA_PREFIX.length)}not(${conjecture}),${spass.substring(insertPos + FORMULA_PREFIX.length)}`;
  }

  toDIMACSMultiple (fileContents, allowRenaming = true) {
    return this.execMultiple(fileContents, this.getCNFArgs(allowRenaming), this.parseCNF);
  }

  toDIMACS (formulae, allowRenaming = true) {
    const spass = formulae[FormulaField.SPASS];
    if (!spass) {
      return Promise.reject(Solver.SPASS_NOT_FOUND);
    }

    return this.exec(spass, this.getCNFArgs(allowRenaming), this.parseCNF);
  }

  getCNFArgs (allowRenaming) {
    return (allowRenaming ? CNF_ARGS : CNF_NO_RENAMING_ARGS).concat([`-TimeLimit=${this.timeout}`]);
  }

  parseCNF (output) {
    const PREDICATES_LIST_START = 'predicates[';
    const PREDICATES_LIST_END = '].';

    const CLAUSE_LIST_START = 'list_of_clauses(axioms, cnf).';
    const CLAUSE_LIST_END = 'end_of_list.';

    const RENAMING_PREDICATE_PREFIX = 'SkC';

    const startOfPredicatesList = output.indexOf(PREDICATES_LIST_START) + PREDICATES_LIST_START.length;
    const endOfPredicatesList = output.indexOf(PREDICATES_LIST_END, startOfPredicatesList);
    const predicates = output.substring(startOfPredicatesList, endOfPredicatesList).split('), ').map(predicate => predicate.substring(0, predicate.indexOf(',')).trim().replace('(', ''));
    const numberOfFeaturePredicates = predicates.filter(predicate => !predicate.startsWith(RENAMING_PREDICATE_PREFIX)).length;
    const numberOfPredicates = predicates.length;

    const replaceRenamingPredicate = predicate => {
      return predicate.startsWith(RENAMING_PREDICATE_PREFIX) ? Number.parseInt(predicate.substring(RENAMING_PREDICATE_PREFIX.length)) + numberOfFeaturePredicates + 1 : predicate;
    };

    const startOfClauseList = output.indexOf(CLAUSE_LIST_START) + CLAUSE_LIST_START.length;
    const endOfClauseList = output.indexOf(CLAUSE_LIST_END, startOfClauseList);
    let clauses = output.substring(startOfClauseList, endOfClauseList).trim();

    clauses = clauses.split('\n').map(clause => {
      clause = clause.trim().replace('clause( || ', '');
      clause = clause.substring(0, clause.indexOf(','));
      return clause.split(' -> ').map(implicationSide => implicationSide.split(' '));
    });

    clauses = clauses.map(clause => {
      let dimacsLine = '';

      const leftOperands = clause[0];
      leftOperands.filter(operand => operand.length).forEach(operand => {
        dimacsLine += `-${replaceRenamingPredicate(operand)} `;
      });

      const rightOperands = clause[1];
      rightOperands.filter(operand => operand.length).forEach(operand => {
        dimacsLine += `${replaceRenamingPredicate(operand)} `;
      });

      dimacsLine += '0';

      return dimacsLine;
    });

    return `p cnf ${numberOfPredicates} ${clauses.length}\n${clauses.join('\n')}\n`;
  }

  parseProof (output) {
    const ERROR_MESSAGE = 'Unable to parse proof';

    if (this.parseSAT(output)) {
      const model = output.match(/^SPASS Minimal Model: ((?:-?\d+,)*-?\d+)/m);
      if (!(model && model.length === 2)) {
        throw new Error(ERROR_MESSAGE);
      }

      return model[1].split(',').map(Number).map(index => {
        return {
          id: Math.abs(index),
          type: index > 0 ? ProofStepType.COMPLETION_SELECTED : ProofStepType.COMPLETION_DESELECTED
        };
      }).sort((a, b) => a.id - b.id);
    } else {
      let proof = output.match(/^Here is a proof with depth.*\n((?:.*\n)+)Formulae used in the proof/m);
      if (!(proof && proof.length === 2)) {
        throw new Error(ERROR_MESSAGE);
      }
      proof = proof[1];

      proof = proof.split('\n').filter(step => step.trim().length > 0).map(step => step.split(' || '));

      return proof.map(step => {
        if (step.length < 2) {
          throw new Error(ERROR_MESSAGE);
        }

        const clauses = step[0];
        let term = step[1].replaceAll('*', '').replaceAll('.', '');
        let [leftTerm, rightTerm] = term.split(' -> ');

        const hasLeftTerm = leftTerm.trim().length > 0;
        if (hasLeftTerm) {
          const leftOperands = leftTerm.split(' ');
          leftTerm = leftOperands.join(', ');
          if (leftOperands.length === 2) {
            leftTerm = `${leftOperands[0]} ${Constraint.EXCLUDES_SIGN} ${leftOperands[1]}`;
          }
          if (leftOperands.length > 2) {
            leftTerm = `not(and(${leftTerm}))`;
          }
        }

        const hasRightTerm = rightTerm.trim().length > 0;
        if (hasRightTerm) {
          const rightOperands = rightTerm.split(' ');
          rightTerm = rightOperands.join(', ');
          if (rightOperands.length > 1) {
            rightTerm = `or(${rightTerm})`;
          }
        }

        term = `${hasLeftTerm ? leftTerm : ''}${hasLeftTerm && hasRightTerm ? ` ${Constraint.IMPLIES_SIGN} ` : ''}${hasRightTerm ? rightTerm : ''}`;

        const id = clauses.substring(0, clauses.indexOf('['));
        const steps = Array.from(new Set(clauses.substring(clauses.lastIndexOf(':') + 1, clauses.lastIndexOf(']')).split(',').map(clause => clause.substring(0, clause.indexOf('.')))));

        if (proof.indexOf(step) === proof.length - 1) {
          return {
            id,
            type: ProofStepType.CONTRADICTION,
            steps
          };
        } else if (clauses.includes(':Inp')) {
          return {
            id,
            type: ProofStepType.INPUT,
            term
          };
        } else if (clauses.includes(':MRR')) {
          return {
            id,
            type: ProofStepType.RESOLUTION,
            term,
            steps
          };
        } else {
          throw new Error(ERROR_MESSAGE);
        }
      });
    }
  }
}

module.exports = SPASS;
