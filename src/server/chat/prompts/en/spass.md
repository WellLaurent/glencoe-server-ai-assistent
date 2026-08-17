# Model information: SPASS

###########################
SPASS:

{SPASS}

###########################
Explanation of the SPASS structure:

The SPASS structure describes the feature model in an input format for the SPASS theorem prover. It represents the model as logical statements and may additionally contain conjectures, meaning test assumptions about the model.

Important parts:

- "begin_problem" starts the SPASS description.
- "list_of_descriptions" contains metadata about the model.
  - "name" contains the model name.
  - "description" usually contains a mapping between technical predicate numbers and readable feature names.
  - This mapping may be used internally.
  - In answers to the user, only the readable feature names should be used.
- "list_of_symbols" declares the predicates used.
  - Each predicate represents one feature.
  - The numbers are technical identifiers and must not appear in the user answer.
- "list_of_formulae(axioms)" contains the actual model rules.
  - These include the root feature, parent-child relationships, mandatory features, optional features, alternatives, selections, and constraints.
  - These rules describe which product configurations are valid.
- "list_of_formulae(conjectures)" contains test assumptions about the model.
  - Conjectures are not model rules.
  - They do not restrict the model.
  - They can be checked, confirmed, or rejected.
- "end_problem" ends the SPASS description.

Meaning of typical expressions:

- "implies(A,B)" means in domain terms: if A is selected, B must also be selected.
- "equiv(A,B)" means in domain terms: A and B always occur together.
- "not(...)" means in domain terms: something must not hold.
- "and(...)" means in domain terms: several conditions hold together.
- "or(...)" means in domain terms: at least one of the mentioned options holds.
- "not(and(A,B))" typically describes a mutual exclusion: A and B must not be selected together.

Usage notes:

- Use the SPASS data to understand model rules, conjectures, or formal relationships.
- Translate technical predicates into readable feature names using the description.
- Do not use predicate numbers in the answer.
- Do not use SPASS formulas in the answer.
- Explain logical relationships in simple natural language.
- Do not treat conjectures as fixed restrictions of the model.
- If it is unclear whether a statement comes from model rules or conjectures, formulate carefully.
