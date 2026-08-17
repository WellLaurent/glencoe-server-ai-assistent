# Model information: DIMACS

###########################
DIMACS:

{DIMACS}

###########################
Explanation of the DIMACS structure:

The DIMACS structure describes the feature model as a propositional formula in conjunctive normal form. This representation is mainly suitable for SAT solvers and less suitable for direct user explanations.

Important parts:

- Lines with "c" are comments.
  - They map technical numbers to readable feature names.
  - This mapping may be used internally.
  - In answers to the user, only the feature names may be used, not the numbers.
- The line with "p cnf" describes the size of the formula.
  - The first number gives the number of variables.
  - The second number gives the number of clauses.
- Every following line describes one condition of the model.
- Every condition ends with "0".
- A positive number means: the corresponding feature is included.
- A negative number means: the corresponding feature is not included.
- All conditions together must be satisfied for a configuration to be valid.

Usage notes:

- Use DIMACS only to answer technical questions about the formal representation or solver input.
- If possible, prefer a more understandable model information source such as GFM for domain-level user questions.
- Do not use numbers from the DIMACS representation in answers.
- Do not use logical formulas in the answer.
- Explain relationships only in natural language.
- If DIMACS alone does not make it clear which domain-level modeling decision is behind a condition, say so briefly and understandably.
